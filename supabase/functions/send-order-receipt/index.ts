import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resendApiKey = Deno.env.get("RESEND_API_KEY");
const supabaseUrl = Deno.env.get("SUPABASE_URL");
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    if (req.method !== 'POST') {
      return new Response("Method Not Allowed. This webhook expects a POST request with a JSON payload.", { 
        status: 405,
        headers: corsHeaders
      });
    }

    // 1. Parse the webhook payload
    let payload;
    try {
      payload = await req.json();
    } catch (e) {
      return new Response(JSON.stringify({ error: "Invalid or missing JSON payload" }), { 
        status: 400, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      });
    }
    console.log("Webhook payload received:", payload);
    
    // Only process INSERTS on the orders table
    if (payload.type !== 'INSERT' || payload.table !== 'orders') {
      return new Response(JSON.stringify({ message: "Ignored" }), { 
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
    
    const order = payload.record;
    
    // 2. Initialize Supabase Admin Client to fetch user email
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase environment variables");
    }
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    const { data: { user }, error: userError } = await supabase.auth.admin.getUserById(order.user_id);
    
    if (userError || !user) {
      console.error("Error fetching user:", userError);
      throw new Error("Failed to fetch user email");
    }
    
    const userEmail = user.email;
    const orderNumber = order.id.split('-')[0].toUpperCase();
    
    // 3. Send Email via Resend
    if (!resendApiKey) {
      throw new Error("Missing RESEND_API_KEY");
    }

    const htmlBody = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
        <h1 style="color: #000;">Order Confirmed! 🎉</h1>
        <p>Hi there,</p>
        <p>Thank you for shopping at Veloura! Your order <strong>#${orderNumber}</strong> has been successfully placed.</p>
        
        <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Order Summary</h3>
          <p><strong>Total Amount:</strong> ₹${order.total_amount.toLocaleString('en-IN')}</p>
          <p><strong>Delivery Address:</strong> ${order.delivery_address}</p>
          <p><strong>Payment Method:</strong> ${order.payment_method}</p>
        </div>
        
        <p>We'll notify you once your order ships.</p>
        <br/>
        <p>Best regards,<br/>The Veloura Team</p>
      </div>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Veloura <onboarding@resend.dev>",
        to: [userEmail],
        subject: `Your Veloura Order #${orderNumber} is Confirmed!`,
        html: htmlBody,
      }),
    });

    if (res.ok) {
      return new Response(JSON.stringify({ message: "Email sent successfully" }), { 
        status: 200, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      });
    } else {
      const errText = await res.text();
      console.error("Resend error:", errText);
      return new Response(JSON.stringify({ error: errText }), { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
    
  } catch (error) {
    console.error("Function error:", error.message);
    return new Response(JSON.stringify({ error: error.message }), { 
      status: 500, 
      headers: { ...corsHeaders, "Content-Type": "application/json" } 
    });
  }
});
