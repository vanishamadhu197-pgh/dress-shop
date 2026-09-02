-- 1. Create Designers Table
CREATE TABLE public.designers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    handle TEXT NOT NULL,
    avatar_url TEXT
);

-- 2. Create Categories Table
CREATE TABLE public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL
);

-- 3. Create Products (Dresses) Table
CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    price_in_inr NUMERIC NOT NULL,
    original_price_in_inr NUMERIC,
    description TEXT,
    image_url TEXT,
    in_stock BOOLEAN DEFAULT true,
    rating NUMERIC(2,1) DEFAULT 0,
    reviews_count INTEGER DEFAULT 0,
    saves INTEGER DEFAULT 0,
    views INTEGER DEFAULT 0,
    designer_id UUID REFERENCES public.designers(id) ON DELETE SET NULL,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Create Product Tags Table (Many-to-Many via array for simplicity, or distinct table)
CREATE TABLE public.product_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    tag_name TEXT NOT NULL
);

-- 5. Create Cart Table (for persisting cart state)
CREATE TABLE public.cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    quantity INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Create Wishlist Table
CREATE TABLE public.wishlist_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Create Orders Table
CREATE TABLE public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    total_amount NUMERIC NOT NULL,
    status TEXT DEFAULT 'Pending',
    delivery_address TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Create Order Items Table
CREATE TABLE public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL,
    price_at_purchase NUMERIC NOT NULL
);

-- =========================================================================
-- SECURITY: ENABLE ROW LEVEL SECURITY (RLS)
-- =========================================================================

-- Products, Categories, Designers are publicly readable
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Products are public" ON public.products FOR SELECT USING (true);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Categories are public" ON public.categories FOR SELECT USING (true);

ALTER TABLE public.designers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Designers are public" ON public.designers FOR SELECT USING (true);

ALTER TABLE public.product_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Product tags are public" ON public.product_tags FOR SELECT USING (true);

-- Cart and Wishlist are only readable/writable by the authenticated user
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own cart" ON public.cart_items 
    FOR ALL USING (auth.uid() = user_id);

ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own wishlist" ON public.wishlist_items 
    FOR ALL USING (auth.uid() = user_id);

-- Orders and Order Items are only readable/writable by the authenticated user
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own orders" ON public.orders 
    FOR ALL USING (auth.uid() = user_id);

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own order items" ON public.order_items 
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
    );
CREATE POLICY "Users can insert their own order items" ON public.order_items 
    FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
    );

-- =========================================================================
-- SEED DATA
-- =========================================================================


-- AUTO-GENERATED SEED DATA

-- Insert Designers
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111101', 'Luxe Essentials', '@priyacollections', 'https://randomuser.me/api/portraits/women/5.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111102', 'Sunny Bloom Studio', '@lakshmiboutique', 'https://randomuser.me/api/portraits/women/9.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111103', 'Kavya Ethnic Studio', '@kavyaethnic', 'https://randomuser.me/api/portraits/women/11.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111104', 'Priya Collections', '@priyacollections', 'https://randomuser.me/api/portraits/women/5.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111105', 'Shree Fashion', '@shreefashion', 'https://randomuser.me/api/portraits/women/15.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111106', 'Desert Muse India', '@desertmuseindia', 'https://randomuser.me/api/portraits/women/23.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111107', 'Vera''s Atelier', '@verasatelier', 'https://randomuser.me/api/portraits/women/20.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111108', 'Studio Nuit', '@studionuit', 'https://randomuser.me/api/portraits/women/27.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111109', 'Petal & Stitch', '@petalstitch', 'https://randomuser.me/api/portraits/women/34.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111110', 'Green Thread Co.', '@greenthread', 'https://randomuser.me/api/portraits/women/38.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111111', 'Glam by Rosa', '@glamrosa', 'https://randomuser.me/api/portraits/women/15.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111112', 'Retro Revive', '@retrorevive', 'https://randomuser.me/api/portraits/women/44.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111113', 'House of Laurent', '@houseoflaurent', 'https://randomuser.me/api/portraits/women/11.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111114', 'Lakshmi Boutique', '@studionuit', 'https://randomuser.me/api/portraits/women/27.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111115', 'Fusion Threads', '@fusionthreads', 'https://randomuser.me/api/portraits/women/41.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111116', 'Nyra Designs', '@nyradesigns', 'https://randomuser.me/api/portraits/women/52.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111117', 'Urban Ethnic', '@urbanethnic', 'https://randomuser.me/api/portraits/women/63.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111118', 'Boho Chic India', '@bohochicindia', 'https://randomuser.me/api/portraits/women/12.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111119', 'Sabyasachi Heritage', '@sabyasachiheritage', 'https://randomuser.me/api/portraits/women/65.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111120', 'Nalli Silks', '@nallisilks', 'https://randomuser.me/api/portraits/women/48.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111121', 'Luxe Couture', '@luxecouture', 'https://randomuser.me/api/portraits/women/22.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111122', 'Cotton Fab', '@cottonfab', 'https://randomuser.me/api/portraits/women/14.jpg') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.designers (id, name, handle, avatar_url) VALUES ('11111111-1111-1111-1111-111111111123', 'Studio Urban', '@studiourban', 'https://randomuser.me/api/portraits/women/35.jpg') ON CONFLICT (id) DO NOTHING;

-- Insert Categories
INSERT INTO public.categories (id, slug, display_name) VALUES ('33333333-3333-3333-3333-333333333301', 'casual', 'Casual') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (id, slug, display_name) VALUES ('33333333-3333-3333-3333-333333333302', 'formal', 'Formal') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (id, slug, display_name) VALUES ('33333333-3333-3333-3333-333333333303', 'evening', 'Evening') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (id, slug, display_name) VALUES ('33333333-3333-3333-3333-333333333304', 'summer', 'Summer') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (id, slug, display_name) VALUES ('33333333-3333-3333-3333-333333333305', 'party', 'Party') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (id, slug, display_name) VALUES ('33333333-3333-3333-3333-333333333306', 'bohemian', 'Bohemian') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (id, slug, display_name) VALUES ('33333333-3333-3333-3333-333333333307', 'bridal', 'Bridal') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (id, slug, display_name) VALUES ('33333333-3333-3333-3333-333333333308', 'cocktail', 'Cocktail') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (id, slug, display_name) VALUES ('33333333-3333-3333-3333-333333333309', 'vintage', 'Vintage') ON CONFLICT (slug) DO NOTHING;

-- Insert Products
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777701', 'Anarkali Kurti — Floral Bloom', 1299, 2199, 'Elegant floral Anarkali kurti in soft cotton blend. Perfect for festive occasions, family gatherings, and everyday elegance.', 'assets/kurti1.jpg', true, 4.8, 312, 4821, 29400, '11111111-1111-1111-1111-111111111101', '33333333-3333-3333-3333-333333333301') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777701', 'Anarkali');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777701', 'Floral');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777701', 'Cotton');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777701', 'Festive');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777702', 'Straight Kurti — Pastel Charm', 999, 1599, 'Minimalist straight-cut kurti in pastel shades. Office-ready and effortlessly stylish for modern women.', 'assets/kurti2.jpg', true, 4.6, 198, 3102, 18700, '11111111-1111-1111-1111-111111111102', '33333333-3333-3333-3333-333333333302') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777702', 'Straight Cut');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777702', 'Pastel');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777702', 'Office Wear');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777702', 'Modern');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777703', 'Embroidered Kurti — Heritage Craft', 1849, 3200, 'Richly embroidered kurti inspired by traditional Indian craftsmanship. Handcrafted detailing on premium fabric.', 'assets/kurti3.jpg', true, 4.9, 421, 5670, 38200, '11111111-1111-1111-1111-111111111103', '33333333-3333-3333-3333-333333333303') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777703', 'Embroidered');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777703', 'Traditional');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777703', 'Handcraft');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777703', 'Premium');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777704', 'A-Line Kurti — Summer Fresh', 849, 1299, 'Breezy A-line kurti in vibrant summer colours. Light, comfortable, and perfect for hot days.', 'assets/kurti4.jpg', true, 4.5, 144, 2980, 16400, '11111111-1111-1111-1111-111111111104', '33333333-3333-3333-3333-333333333304') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777704', 'A-Line');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777704', 'Summer');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777704', 'Vibrant');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777704', 'Lightweight');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777705', 'Kurti with Palazzo — Festival Set', 1649, 2800, 'Stunning festival set with printed kurti and matching palazzo pants. Complete the look in style.', 'assets/kurti5.jpg', true, 4.7, 389, 6890, 44000, '11111111-1111-1111-1111-111111111105', '33333333-3333-3333-3333-333333333305') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777705', 'Set');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777705', 'Palazzo');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777705', 'Festival');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777705', 'Printed');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777706', 'Long Kurti — Boho Ethnic', 1199, 2000, 'Floor-length boho kurti with mirror work and tassel detailing. Free-spirited, elegant, and uniquely you.', 'assets/kurti6.jpg', true, 4.8, 267, 4230, 27800, '11111111-1111-1111-1111-111111111106', '33333333-3333-3333-3333-333333333306') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777706', 'Long');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777706', 'Mirror Work');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777706', 'Tassel');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777706', 'Ethnic Boho');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777707', 'Ivory Dream Bridal Gown', 12499, 18000, 'An ethereal bridal gown with delicate lace appliqué and a sweeping cathedral train. Your fairytale begins here.', 'assets/hero_gown.png', true, 5, 512, 9820, 72000, '11111111-1111-1111-1111-111111111107', '33333333-3333-3333-3333-333333333307') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777707', 'Ivory');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777707', 'Lace');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777707', 'Cathedral Train');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777707', 'Bridal');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777708', 'Floral Maxi Dress', 2199, 3500, 'Light, breezy floral maxi dress perfect for garden parties, brunches, and weekend getaways.', 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=80', true, 4.4, 178, 3102, 18700, '11111111-1111-1111-1111-111111111102', '33333333-3333-3333-3333-333333333304') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777708', 'Floral');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777708', 'Maxi');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777708', 'Summer');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777708', 'Cotton');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777709', 'Midnight Velvet Slip Dress', 3499, 5200, 'Luxuriously smooth velvet slip dress in deep midnight blue. Simple, stunning, and utterly sophisticated.', 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&q=80', true, 4.7, 203, 3780, 22100, '11111111-1111-1111-1111-111111111108', '33333333-3333-3333-3333-333333333308') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777709', 'Velvet');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777709', 'Slip Dress');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777709', 'Navy');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777709', 'Cocktail');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777710', 'Rosé Balloon Sleeve Dress', 2499, 3800, 'Charming balloon sleeves in blush rosé. The perfect date-night dress that works just as well for daytime outings.', 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=600&q=80', false, 4.6, 156, 4210, 27000, '11111111-1111-1111-1111-111111111109', '33333333-3333-3333-3333-333333333301') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777710', 'Blush');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777710', 'Balloon Sleeve');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777710', 'Date Night');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777710', 'Cute');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777711', 'Sage Wrap Midi Dress', 1999, 2999, 'A universally flattering wrap silhouette in sage green. Adjustable fit, timeless style.', 'https://images.unsplash.com/photo-1515347619152-478ebaf15a77?w=600&q=80', true, 4.3, 91, 1980, 11200, '11111111-1111-1111-1111-111111111110', '33333333-3333-3333-3333-333333333301') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777711', 'Sage');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777711', 'Wrap');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777711', 'Midi');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777711', 'Versatile');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777712', 'Emerald Velvet Party Dress', 3299, 4800, 'Sumptuous emerald velvet mini with puffed sleeves. The ultimate festive season show-stopper.', 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&q=80', true, 4.8, 344, 5120, 33000, '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333305') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777712', 'Emerald');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777712', 'Velvet');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777712', 'Puff Sleeve');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777712', 'Festive');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777713', '1950s Tea Party Dress', 3799, 5500, 'Swing into the past with this polka-dot 1950s-inspired tea-length dress. Full skirt, fitted bodice, pure nostalgia.', 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=80', true, 4.5, 189, 5630, 34500, '11111111-1111-1111-1111-111111111112', '33333333-3333-3333-3333-333333333309') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777713', 'Vintage');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777713', 'Polka Dot');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777713', 'Tea Length');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777713', '1950s');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777714', 'Dusty Rose Boho Maxi', 2799, 4200, 'Romantic dusty rose maxi with flowy tiers and crochet detailing. Made for golden-hour moments.', 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80', true, 4.6, 222, 4030, 25800, '11111111-1111-1111-1111-111111111106', '33333333-3333-3333-3333-333333333306') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777714', 'Dusty Rose');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777714', 'Tiered');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777714', 'Crochet');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777714', 'Romantic');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777715', 'Corporate Emerald Sheath', 2999, 4500, 'Polished emerald green sheath dress with clean lines. Effortlessly professional for important meetings.', 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&q=80', true, 4.4, 112, 1650, 9800, '11111111-1111-1111-1111-111111111113', '33333333-3333-3333-3333-333333333302') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777715', 'Emerald');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777715', 'Sheath');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777715', 'Office');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777715', 'Professional');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777716', 'Noir Asymmetric Cocktail', 4299, 6000, 'Sharp asymmetric hemline and one-shoulder strap create a modern art-inspired cocktail silhouette.', 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=600&q=80', true, 4.7, 176, 2940, 17800, '11111111-1111-1111-1111-111111111114', '33333333-3333-3333-3333-333333333308') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777716', 'Black');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777716', 'Asymmetric');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777716', 'One Shoulder');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777716', 'Modern');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777717', 'Indo-Western Dhoti Kurti Set', 2599, 3999, 'A chic fusion of traditional silhouette and modern cuts. Features a draped dhoti bottom with an embroidered peplum kurti.', 'https://images.unsplash.com/photo-1622519356614-2ccfbaf4bd60?w=600&q=80', true, 4.8, 215, 3410, 15200, '11111111-1111-1111-1111-111111111115', '33333333-3333-3333-3333-333333333305') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777717', 'Indo-Western');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777717', 'Dhoti');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777717', 'Peplum');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777717', 'Fusion');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777718', 'Asymmetric Cape Kurti', 3199, 4500, 'Elevate your evening look with this Indo-Western cape style kurti. Flowy georgette with minimal zari work on the borders.', 'https://images.unsplash.com/photo-1495385794356-15371f348c31?w=600&q=80', true, 4.6, 189, 4120, 22000, '11111111-1111-1111-1111-111111111116', '33333333-3333-3333-3333-333333333303') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777718', 'Cape');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777718', 'Indo-Western');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777718', 'Georgette');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777718', 'Evening');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777719', 'Jacket Style Slit Kurti', 2899, 4200, 'A contemporary jacket-style long kurti with a high front slit. Pair it with denim or leggings for a smart Indo-Western look.', 'https://images.unsplash.com/photo-1512411984620-3331b6540b71?w=600&q=80', true, 4.5, 134, 2890, 12400, '11111111-1111-1111-1111-111111111117', '33333333-3333-3333-3333-333333333301') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777719', 'Jacket Kurti');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777719', 'Slit');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777719', 'Contemporary');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777719', 'Fusion');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777720', 'Kaftan Kurti with Tassels', 1899, 2799, 'Breezy and stylish Indo-Western Kaftan kurti with bohemian tassel details. Perfect for resort wear or festive brunches.', 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=600&q=80', true, 4.7, 201, 3750, 19800, '11111111-1111-1111-1111-111111111118', '33333333-3333-3333-3333-333333333304') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777720', 'Kaftan');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777720', 'Boho');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777720', 'Indo-Western');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777720', 'Tassels');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777721', 'Royal Red Bridal Lehenga', 45999, 65000, 'A breathtaking bridal lehenga in rich crimson red, heavily embroidered with zardozi and antique gold threadwork. Features a double dupatta for that perfect royal entrance.', 'https://images.unsplash.com/photo-1595349658394-1b058a58ec71?w=600&q=80', true, 5, 421, 12400, 89000, '11111111-1111-1111-1111-111111111119', '33333333-3333-3333-3333-333333333307') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777721', 'Bridal');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777721', 'Lehenga');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777721', 'Red');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777721', 'Zardozi');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777722', 'Kanjivaram Silk Saree', 18499, 24000, 'Authentic handwoven Kanjivaram silk saree in deep magenta with an intricate gold zari border. A timeless heirloom piece for weddings and grand festivals.', 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80', true, 4.9, 632, 8300, 45000, '11111111-1111-1111-1111-111111111120', '33333333-3333-3333-3333-333333333302') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777722', 'Saree');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777722', 'Silk');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777722', 'Kanjivaram');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777722', 'Traditional');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777723', 'Sequin Mermaid Party Gown', 8999, 14500, 'Make the whole room shimmer. A figure-hugging mermaid silhouette gown entirely covered in rose-gold sequins with a dramatic sweeping train.', 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&q=80', true, 4.8, 289, 5600, 31000, '11111111-1111-1111-1111-111111111121', '33333333-3333-3333-3333-333333333305') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777723', 'Gown');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777723', 'Sequin');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777723', 'Rose Gold');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777723', 'Party');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777724', 'Linen Everyday Tunic Top', 999, 1499, 'Effortlessly breezy linen tunic with a mandarin collar and roll-up sleeves. The perfect staple for hot summer days and casual errands.', 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=600&q=80', true, 4.5, 87, 2100, 15400, '11111111-1111-1111-1111-111111111122', '33333333-3333-3333-3333-333333333301') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777724', 'Tunic');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777724', 'Linen');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777724', 'Casual');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777724', 'Everyday');
INSERT INTO public.products (id, title, price_in_inr, original_price_in_inr, description, image_url, in_stock, rating, reviews_count, saves, views, designer_id, category_id) VALUES ('77777777-7777-7777-7777-777777777725', 'Printed Silk Co-ord Set', 3499, 5200, 'A bold geometric print co-ord set featuring wide-leg trousers and a matching oversized silk blouse. Ultimate comfort meets high fashion.', 'https://images.unsplash.com/photo-1502716115624-b56ef31409bb?w=600&q=80', true, 4.7, 145, 4900, 28000, '11111111-1111-1111-1111-111111111123', '33333333-3333-3333-3333-333333333305') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777725', 'Co-ord');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777725', 'Silk');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777725', 'Printed');
INSERT INTO public.product_tags (product_id, tag_name) VALUES ('77777777-7777-7777-7777-777777777725', 'Modern');
