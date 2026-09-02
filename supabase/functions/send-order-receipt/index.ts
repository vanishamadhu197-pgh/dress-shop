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
      return new Response("Method Not Allowed. This endpoint expects a POST request.", { 
        status: 405,
        headers: corsHeaders
      });
    }

    // 1. Parse the payload
    let payload;
    try {
      payload = await req.json();
    } catch (e) {
      return new Response(JSON.stringify({ error: "Invalid or missing JSON payload" }), { 
        status: 400, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      });
    }
    console.log("Order receipt payload received:", JSON.stringify(payload));
    
    const order = payload.record || payload.order || payload;
    if (!order || !order.id) {
      return new Response(JSON.stringify({ error: "Missing order details in payload" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
    
    // 2. Resolve User Email
    let userEmail = payload.user_email || payload.email;
    
    if (!userEmail && order.user_id && supabaseUrl && supabaseServiceKey) {
      try {
        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        const { data: { user }, error: userError } = await supabase.auth.admin.getUserById(order.user_id);
        if (user && user.email) {
          userEmail = user.email;
        }
      } catch (err) {
        console.warn("Could not fetch user email via Admin API:", err.message);
      }
    }
    
    if (!userEmail) {
      throw new Error("Recipient email address could not be resolved.");
    }
    
    const orderNumber = String(order.id).split('-')[0].toUpperCase();
    const items = payload.items || [];
    
    // 3. Build HTML items table
    let itemsHtml = '';
    if (Array.isArray(items) && items.length > 0) {
      itemsHtml = `
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <thead>
            <tr style="background-color: #f8f9fa; border-bottom: 2px solid #e9ecef;">
              <th style="padding: 10px; text-align: left; font-size: 13px; color: #495057;">Item</th>
              <th style="padding: 10px; text-align: center; font-size: 13px; color: #495057;">Qty</th>
              <th style="padding: 10px; text-align: right; font-size: 13px; color: #495057;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${items.map(item => `
              <tr style="border-bottom: 1px solid #f1f3f5;">
                <td style="padding: 12px 10px; font-size: 14px; color: #212529;">
                  <strong>${item.title || 'Veloura Dress'}</strong>
                </td>
                <td style="padding: 12px 10px; text-align: center; font-size: 14px; color: #6c757d;">
                  ${item.qty || 1}
                </td>
                <td style="padding: 12px 10px; text-align: right; font-size: 14px; font-weight: 600; color: #212529;">
                  ${item.price || `₹${order.total_amount}`}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }

    // 4. Build Complete Email HTML
    const htmlBody = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f5f7; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
          .header { background: linear-gradient(135deg, #C2185B 0%, #7B1FA2 100%); padding: 32px 24px; text-align: center; color: #ffffff; }
          .header h1 { margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.5px; }
          .header p { margin: 8px 0 0 0; opacity: 0.9; font-size: 14px; }
          .content { padding: 32px 24px; color: #333333; }
          .badge { display: inline-block; background: #E8F5E9; color: #2E7D32; font-weight: 700; font-size: 12px; padding: 4px 12px; border-radius: 99px; margin-bottom: 12px; }
          .summary-box { background-color: #fafafa; border: 1px solid #ebebeb; border-radius: 12px; padding: 20px; margin: 24px 0; }
          .summary-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
          .total-row { border-top: 1px solid #e0e0e0; padding-top: 12px; margin-top: 12px; font-size: 16px; font-weight: 800; color: #C2185B; }
          .footer { text-align: center; padding: 24px; font-size: 12px; color: #888888; border-top: 1px solid #eeeeee; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Veloura</h1>
            <p>Fashion Inspiration & Luxury Boutique</p>
          </div>
          <div class="content">
            <span class="badge">✓ ORDER CONFIRMED</span>
            <h2 style="margin: 0 0 8px 0; font-size: 22px; color: #111111;">Thank you for your order! 🎉</h2>
            <p style="font-size: 15px; line-height: 1.5; color: #555555; margin-top: 0;">
              Your order <strong>#${orderNumber}</strong> has been received and is being prepared with love.
            </p>
            
            ${itemsHtml}

            <div class="summary-box">
              <h3 style="margin: 0 0 16px 0; font-size: 15px; color: #111111;">Order Details</h3>
              <p style="margin: 6px 0; font-size: 14px;"><strong>Order ID:</strong> #${orderNumber}</p>
              <p style="margin: 6px 0; font-size: 14px;"><strong>Total Amount:</strong> ₹${Number(order.total_amount).toLocaleString('en-IN')}</p>
              <p style="margin: 6px 0; font-size: 14px;"><strong>Payment Method:</strong> ${order.payment_method || 'Online Payment'}</p>
              <p style="margin: 6px 0; font-size: 14px;"><strong>Delivery Address:</strong> ${order.delivery_address || 'Provided at checkout'}</p>
              <p style="margin: 6px 0; font-size: 14px;"><strong>Estimated Delivery:</strong> 5–7 Business Days</p>
            </div>

            <p style="font-size: 14px; color: #555555; line-height: 1.6;">
              We will send you shipping updates once your package is dispatched. If you have any questions, simply reply to this email.
            </p>
          </div>
          <div class="footer">
            <p style="margin: 0;">© 2026 Veloura Inc. All rights reserved.</p>
            <p style="margin: 4px 0 0 0;">Thank you for being part of our fashion community.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // 5. Send via Resend API
    if (!resendApiKey) {
      console.warn("RESEND_API_KEY is not configured in Supabase Secrets.");
      return new Response(JSON.stringify({ 
        success: false, 
        message: "Order placed, but RESEND_API_KEY is not configured." 
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Veloura <onboarding@resend.dev>",
        to: [userEmail],
        subject: `Your Veloura Order #${orderNumber} is Confirmed! 👗`,
        html: htmlBody,
      }),
    });

    if (res.ok) {
      const resJson = await res.json();
      console.log("Resend email sent successfully:", resJson);
      return new Response(JSON.stringify({ 
        success: true, 
        message: "Order receipt sent to " + userEmail,
        id: resJson.id 
      }), { 
        status: 200, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      });
    } else {
      const errText = await res.text();
      console.error("Resend API response error:", errText);
      return new Response(JSON.stringify({ 
        success: false, 
        error: errText,
        email: userEmail
      }), { 
        status: 200, // Return 200 so checkout UI doesn't crash if Resend free tier has domain limits
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      });
    }
    
  } catch (error) {
    console.error("Edge function error:", error.message);
    return new Response(JSON.stringify({ error: error.message }), { 
      status: 500, 
      headers: { ...corsHeaders, "Content-Type": "application/json" } 
    });
  }
});
