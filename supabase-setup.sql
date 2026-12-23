-- FEEL PARFUMS: tables and 15 demo products. Run once in an EMPTY Supabase project.
BEGIN;

CREATE SCHEMA drizzle;

CREATE TABLE drizzle.__drizzle_migrations (
    id integer NOT NULL,
    hash text NOT NULL,
    created_at bigint
);

CREATE SEQUENCE drizzle.__drizzle_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE drizzle.__drizzle_migrations_id_seq OWNED BY drizzle.__drizzle_migrations.id;

CREATE TABLE public.brands (
    id text NOT NULL,
    name text NOT NULL,
    description jsonb NOT NULL,
    is_demo boolean DEFAULT false NOT NULL
);

CREATE TABLE public.categories (
    id text NOT NULL,
    name jsonb NOT NULL,
    description jsonb NOT NULL,
    sort integer DEFAULT 0 NOT NULL
);

CREATE TABLE public.messages (
    id text NOT NULL,
    kind text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    order_id text,
    body text NOT NULL,
    handled boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.order_items (
    id text NOT NULL,
    order_id text NOT NULL,
    variant_id text NOT NULL,
    name text NOT NULL,
    brand text NOT NULL,
    image text NOT NULL,
    volume_ml integer NOT NULL,
    unit_cents integer NOT NULL,
    quantity integer NOT NULL
);

CREATE TABLE public.orders (
    id text NOT NULL,
    access_token text NOT NULL,
    checkout_id text NOT NULL,
    user_id text,
    email text NOT NULL,
    address jsonb NOT NULL,
    locale text NOT NULL,
    status text NOT NULL,
    payment_status text NOT NULL,
    payment_provider text,
    payment_ref text,
    shipping_method text NOT NULL,
    subtotal_cents integer NOT NULL,
    shipping_cents integer NOT NULL,
    vat_rate real NOT NULL,
    vat_cents integer NOT NULL,
    total_cents integer NOT NULL,
    needs_attention boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.product_categories (
    product_id text NOT NULL,
    category_id text NOT NULL
);

CREATE TABLE public.products (
    id text NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    brand_id text NOT NULL,
    gender text NOT NULL,
    concentration text NOT NULL,
    family text NOT NULL,
    moods jsonb DEFAULT '[]'::jsonb NOT NULL,
    summary jsonb NOT NULL,
    description jsonb NOT NULL,
    top_notes jsonb NOT NULL,
    heart_notes jsonb NOT NULL,
    base_notes jsonb NOT NULL,
    images jsonb DEFAULT '[]'::jsonb NOT NULL,
    ingredients text DEFAULT ''::text NOT NULL,
    responsible_person text DEFAULT ''::text NOT NULL,
    is_published boolean DEFAULT true NOT NULL,
    is_featured boolean DEFAULT false NOT NULL,
    is_new boolean DEFAULT false NOT NULL,
    is_best_seller boolean DEFAULT false NOT NULL,
    is_demo boolean DEFAULT false NOT NULL,
    popularity integer DEFAULT 0 NOT NULL,
    demo_rating real,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.reviews (
    id text NOT NULL,
    product_id text NOT NULL,
    order_id text NOT NULL,
    author text NOT NULL,
    rating integer NOT NULL,
    body text NOT NULL,
    approved boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.sessions (
    token_hash text NOT NULL,
    user_id text NOT NULL,
    expires_at timestamp with time zone NOT NULL
);

CREATE TABLE public.settings (
    key text NOT NULL,
    value jsonb NOT NULL
);

CREATE TABLE public.subscribers (
    email text NOT NULL,
    locale text NOT NULL,
    consent_text text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.users (
    id text NOT NULL,
    email text NOT NULL,
    name text DEFAULT ''::text NOT NULL,
    password_hash text NOT NULL,
    role text DEFAULT 'customer'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.variants (
    id text NOT NULL,
    product_id text NOT NULL,
    volume_ml integer NOT NULL,
    price_cents integer NOT NULL,
    compare_at_cents integer,
    stock integer DEFAULT 0 NOT NULL
);

ALTER TABLE ONLY drizzle.__drizzle_migrations ALTER COLUMN id SET DEFAULT nextval('drizzle.__drizzle_migrations_id_seq'::regclass);

INSERT INTO drizzle.__drizzle_migrations VALUES (1, 'ddf9b797e179bfa220a46d0564cbbc4396146014a849ff752ba052d38e117e82', 1798032677909);
INSERT INTO drizzle.__drizzle_migrations VALUES (2, '6152c38927d8fc1a28915833c8f45983c134796fdc3cf4af8ecd13d05468dd89', 1798034748598);

INSERT INTO public.brands VALUES ('maison-orvaine', 'Maison Orvaine', '{"en": "Soft florals and fabrics, in glass with a spherical stopper.", "fr": "Fleurs douces et étoffes, dans un flacon au bouchon sphérique.", "nl": "Zachte bloemen en stoffen, in glas met een bolvormige stop."}', true);
INSERT INTO public.brands VALUES ('atelier-veldhaar', 'Atelier Veldhaar', '{"en": "Niche scents inspired by the Flemish landscape.", "fr": "Parfums de niche inspirés du paysage flamand.", "nl": "Nichegeuren geïnspireerd op het Vlaamse landschap."}', true);
INSERT INTO public.brands VALUES ('casa-solvento', 'Casa Solvento', '{"en": "Mediterranean freshness of citrus, blossom and pine.", "fr": "Fraîcheur méditerranéenne d’agrumes, de fleurs et de pin.", "nl": "Mediterrane frisheid van citrus, bloesem en den."}', true);
INSERT INTO public.brands VALUES ('studio-halvorn', 'Studio Halvorn', '{"en": "Northern simplicity: wood, herbs and clean air.", "fr": "Simplicité nordique : bois, herbes et air pur.", "nl": "Noordelijke eenvoud: hout, kruiden en schone lucht."}', true);
INSERT INTO public.brands VALUES ('officine-karsame', 'Officine Karsamé', '{"en": "Rich resins, spices and dark fruit.", "fr": "Résines riches, épices et fruits sombres.", "nl": "Rijke harsen, specerijen en donker fruit."}', true);

INSERT INTO public.categories VALUES ('niche', '{"en": "Niche Fragrances", "fr": "Parfums de niche", "nl": "Nicheparfums"}', '{"en": "Singular compositions from small ateliers, for those who would rather wear something else.", "fr": "Des compositions singulières issues de petits ateliers, pour porter autre chose.", "nl": "Eigenzinnige composities uit kleine ateliers, voor wie liever iets anders draagt."}', 1);
INSERT INTO public.categories VALUES ('everyday', '{"en": "Everyday", "fr": "Pour tous les jours", "nl": "Voor elke dag"}', '{"en": "Light, effortless scents that carry you from morning to evening.", "fr": "Des parfums légers et évidents, du matin au soir.", "nl": "Lichte, vanzelfsprekende geuren die van ochtend tot avond meegaan."}', 2);
INSERT INTO public.categories VALUES ('evening', '{"en": "Evening", "fr": "Pour le soir", "nl": "Voor de avond"}', '{"en": "Deep, warm scents that come alive as the light fades.", "fr": "Des parfums profonds et chauds qui s’éveillent quand la lumière baisse.", "nl": "Diepe, warme geuren die pas echt tot leven komen als het licht zakt."}', 3);

INSERT INTO public.product_categories VALUES ('FP-001', 'everyday');
INSERT INTO public.product_categories VALUES ('FP-002', 'everyday');
INSERT INTO public.product_categories VALUES ('FP-003', 'everyday');
INSERT INTO public.product_categories VALUES ('FP-004', 'evening');
INSERT INTO public.product_categories VALUES ('FP-005', 'niche');
INSERT INTO public.product_categories VALUES ('FP-005', 'evening');
INSERT INTO public.product_categories VALUES ('FP-006', 'niche');
INSERT INTO public.product_categories VALUES ('FP-006', 'everyday');
INSERT INTO public.product_categories VALUES ('FP-007', 'niche');
INSERT INTO public.product_categories VALUES ('FP-007', 'evening');
INSERT INTO public.product_categories VALUES ('FP-008', 'everyday');
INSERT INTO public.product_categories VALUES ('FP-009', 'everyday');
INSERT INTO public.product_categories VALUES ('FP-010', 'everyday');
INSERT INTO public.product_categories VALUES ('FP-011', 'evening');
INSERT INTO public.product_categories VALUES ('FP-012', 'everyday');
INSERT INTO public.product_categories VALUES ('FP-013', 'everyday');
INSERT INTO public.product_categories VALUES ('FP-014', 'niche');
INSERT INTO public.product_categories VALUES ('FP-014', 'evening');
INSERT INTO public.product_categories VALUES ('FP-015', 'evening');

INSERT INTO public.products VALUES ('FP-001', 'soie-blanche', 'Soie Blanche', 'maison-orvaine', 'women', 'edp', 'floral', '["tender", "calm"]', '{"en": "Jasmine and rice milk, soft as silk on warm skin.", "fr": "Jasmin et lait de riz, doux comme la soie sur une peau tiède.", "nl": "Jasmijn en rijstmelk, zacht als zijde op warme huid."}', '{"en": "Soie Blanche opens with pear and white tea and soon turns intimate. Jasmine and peony rest on a creamy veil of rice milk, until only musk and cashmere wood remain. A fragrance that never announces you, but draws people closer.", "fr": "Soie Blanche s’ouvre sur la poire et le thé blanc, puis devient vite intime. Le jasmin et la pivoine reposent sur un voile crémeux de lait de riz, jusqu’à ne laisser que musc et bois de cachemire. Un parfum qui ne s’annonce pas, mais qui rapproche.", "nl": "Soie Blanche opent met peer en witte thee en wordt al snel intiem. Jasmijn en pioenroos rusten op een romige laag rijstmelk, tot alleen musk en kasjmierhout overblijven. Een geur die je niet aankondigt, maar die mensen dichterbij brengt."}', '{"en": ["Pear", "White tea"], "fr": ["Poire", "Thé blanc"], "nl": ["Peer", "Witte thee"]}', '{"en": ["Jasmine", "Peony", "Rice milk"], "fr": ["Jasmin", "Pivoine", "Lait de riz"], "nl": ["Jasmijn", "Pioenroos", "Rijstmelk"]}', '{"en": ["White musk", "Cashmere wood", "Sandalwood"], "fr": ["Musc blanc", "Bois de cachemire", "Santal"], "nl": ["Witte musk", "Kasjmierhout", "Sandelhout"]}', '[{"src": "/images/products/soie-blanche-1.jpg"}, {"src": "/images/products/soie-blanche-2.jpg"}, {"src": "/images/products/soie-blanche-3.jpg"}]', '', '', true, true, false, true, true, 96, 4.8, '2026-10-01 02:00:00+02');
INSERT INTO public.products VALUES ('FP-002', 'rose-minerale', 'Rose Minérale', 'maison-orvaine', 'women', 'edp', 'floral', '["tender", "bright"]', '{"en": "A rose after rain, fresh and faintly mineral.", "fr": "Une rose après la pluie, fraîche et légèrement minérale.", "nl": "Een roos na de regen, fris en licht mineraal."}', '{"en": "Not a romantic bouquet but a rose that has just come through a summer shower. Pink pepper and lychee bring light, geranium keeps the flower green, and wet stone lends a cool, modern undertone.", "fr": "Pas de bouquet romantique, mais une rose qui vient de traverser une averse d’été. Baie rose et litchi apportent la lumière, le géranium garde la fleur verte et la pierre mouillée pose une fraîcheur moderne.", "nl": "Geen romantisch boeket, maar een roos die net een zomerbui heeft gehad. Roze peper en lychee geven licht, geranium houdt de bloem groen, en natte steen zorgt voor een koele, moderne ondertoon."}', '{"en": ["Pink pepper", "Lychee"], "fr": ["Baie rose", "Litchi"], "nl": ["Roze peper", "Lychee"]}', '{"en": ["Rose", "Geranium", "Peony"], "fr": ["Rose", "Géranium", "Pivoine"], "nl": ["Roos", "Geranium", "Pioenroos"]}', '{"en": ["Wet stone", "Patchouli", "White musk"], "fr": ["Pierre mouillée", "Patchouli", "Musc blanc"], "nl": ["Natte steen", "Patchoeli", "Witte musk"]}', '[{"src": "/images/products/rose-minerale-1.jpg"}, {"src": "/images/products/rose-minerale-2.jpg"}, {"src": "/images/products/rose-minerale-3.jpg"}]', '', '', true, true, false, true, true, 92, 4.7, '2026-10-02 02:00:00+02');
INSERT INTO public.products VALUES ('FP-003', 'figue-dombre', 'Figue d’Ombre', 'maison-orvaine', 'unisex', 'edp', 'green', '["calm", "nostalgic"]', '{"en": "The shade of a fig tree, late in August.", "fr": "L’ombre d’un figuier, à la fin du mois d’août.", "nl": "De schaduw van een vijgenboom, laat in augustus."}', '{"en": "Green fig leaf, the milky sap of a broken branch and ripe fruit still warm from the sun. Cedarwood dries the sweetness and leaves a quiet, woody memory.", "fr": "La feuille verte du figuier, la sève laiteuse d’une branche brisée et le fruit mûr, tiédi par le soleil. Le cèdre assèche la douceur et laisse un souvenir boisé et paisible.", "nl": "Groen vijgenblad, het melkachtige sap van een gebroken tak en rijp fruit dat warm is van de zon. Cederhout droogt de zoetheid en laat een rustige, houtige herinnering na."}', '{"en": ["Fig leaf", "Bergamot"], "fr": ["Feuille de figuier", "Bergamote"], "nl": ["Vijgenblad", "Bergamot"]}', '{"en": ["Fig", "Coconut milk"], "fr": ["Figue", "Lait de coco"], "nl": ["Vijg", "Kokosmelk"]}', '{"en": ["Cedarwood", "Tonka bean"], "fr": ["Cèdre", "Fève tonka"], "nl": ["Cederhout", "Tonkaboon"]}', '[{"src": "/images/products/figue-dombre-1.jpg"}, {"src": "/images/products/figue-dombre-2.jpg"}, {"src": "/images/products/figue-dombre-3.jpg"}]', '', '', true, false, true, false, true, 74, 4.5, '2026-12-02 01:00:00+01');
INSERT INTO public.products VALUES ('FP-004', 'iris-velours', 'Iris Velours', 'maison-orvaine', 'women', 'extrait', 'floral', '["tender", "mysterious"]', '{"en": "Powdery orris with the touch of suede.", "fr": "Un iris poudré au toucher de daim.", "nl": "Poederige iris met de aanraking van suède."}', '{"en": "Orris root is cool, powdery and a little earthy. Here it meets violet and heliotrope on a base of suede and vanilla. As an extrait it stays close to the skin and lasts.", "fr": "La racine d’iris est fraîche, poudrée, un rien terreuse. Elle rencontre ici la violette et l’héliotrope, sur un fond de daim et de vanille. En extrait, elle reste près de la peau et dure longtemps.", "nl": "Iriswortel is koel, poederig en een tikje aards. Hier krijgt hij gezelschap van viooltje en heliotroop, op een basis van suède en vanille. Als extrait blijft hij dicht op de huid en houdt hij lang aan."}', '{"en": ["Carrot seed", "Violet"], "fr": ["Graine de carotte", "Violette"], "nl": ["Wortelzaad", "Viooltje"]}', '{"en": ["Orris root", "Heliotrope"], "fr": ["Racine d’iris", "Héliotrope"], "nl": ["Iriswortel", "Heliotroop"]}', '{"en": ["Suede", "Vanilla", "Sandalwood"], "fr": ["Daim", "Vanille", "Santal"], "nl": ["Suède", "Vanille", "Sandelhout"]}', '[{"src": "/images/products/iris-velours-1.jpg"}, {"src": "/images/products/iris-velours-2.jpg"}, {"src": "/images/products/iris-velours-3.jpg"}]', '', '', true, true, false, false, true, 81, 4.9, '2026-10-04 02:00:00+02');
INSERT INTO public.products VALUES ('FP-005', 'rook-riet', 'Rook & Riet', 'atelier-veldhaar', 'unisex', 'edp', 'woody', '["mysterious", "nostalgic"]', '{"en": "Dried reed and birch smoke over a silent pond.", "fr": "Roseau séché et fumée de bouleau au-dessus d’un étang calme.", "nl": "Gedroogd riet en berkenrook boven een stille vijver."}', '{"en": "A November evening by the water. Juniper and black pepper prickle like cold air, then smoke drifts through the reeds. Incense and guaiac wood smoulder for hours after.", "fr": "Un soir de novembre au bord de l’eau. Genièvre et poivre noir piquent comme l’air froid, puis la fumée traverse les roseaux. L’encens et le gaïac couvent encore pendant des heures.", "nl": "Een novemberavond aan het water. Jeneverbes en zwarte peper prikkelen als koude lucht, daarna trekt de rook door het riet. Wierook en guajakhout smeulen nog uren na."}', '{"en": ["Juniper berry", "Black pepper"], "fr": ["Baie de genièvre", "Poivre noir"], "nl": ["Jeneverbes", "Zwarte peper"]}', '{"en": ["Dried reed", "Birch smoke"], "fr": ["Roseau séché", "Fumée de bouleau"], "nl": ["Gedroogd riet", "Berkenrook"]}', '{"en": ["Incense", "Guaiac wood", "Oud wood"], "fr": ["Encens", "Bois de gaïac", "Bois d’oud"], "nl": ["Wierook", "Guajakhout", "Oudhout"]}', '[{"src": "/images/products/rook-riet-1.jpg"}, {"src": "/images/products/rook-riet-2.jpg"}, {"src": "/images/products/rook-riet-3.jpg"}]', '', '', true, true, false, true, true, 90, 4.8, '2026-10-05 02:00:00+02');
INSERT INTO public.products VALUES ('FP-006', 'zilt', 'Zilt', 'atelier-veldhaar', 'unisex', 'edt', 'aquatic', '["calm", "bright"]', '{"en": "Salt on your lips, wind on the beach.", "fr": "Du sel sur les lèvres, du vent sur la plage.", "nl": "Zout op je lippen, wind op het strand."}', '{"en": "The North Sea out of season. Sea salt and grapefruit open clear, seaweed and sage bring the coast close, and driftwood stays behind when the water withdraws.", "fr": "La mer du Nord hors saison. Sel marin et pamplemousse ouvrent avec clarté, algue et sauge rapprochent la côte, et le bois flotté demeure quand l’eau se retire.", "nl": "De Noordzee buiten het seizoen. Zeezout en pompelmoes openen helder, zeewier en salie brengen de kust dichtbij, en drijfhout blijft achter als het water zich terugtrekt."}', '{"en": ["Sea salt", "Grapefruit"], "fr": ["Sel marin", "Pamplemousse"], "nl": ["Zeezout", "Pompelmoes"]}', '{"en": ["Seaweed", "Sage"], "fr": ["Algue", "Sauge"], "nl": ["Zeewier", "Salie"]}', '{"en": ["Driftwood", "Ambergris accord", "Moss"], "fr": ["Bois flotté", "Accord ambre gris", "Mousse"], "nl": ["Drijfhout", "Ambergrisakkoord", "Mos"]}', '[{"src": "/images/products/zilt-1.jpg"}, {"src": "/images/products/zilt-2.jpg"}, {"src": "/images/products/zilt-3.jpg"}]', '', '', true, false, true, true, true, 88, 4.6, '2026-12-05 01:00:00+01');
INSERT INTO public.products VALUES ('FP-007', 'grafiet', 'Grafiet', 'atelier-veldhaar', 'men', 'extrait', 'leather', '["bold", "mysterious"]', '{"en": "Pencil lead, leather and a night without sleep.", "fr": "Crayon, cuir et une nuit sans sommeil.", "nl": "Potlood, leder en een nacht zonder slaap."}', '{"en": "Grafiet smells of a draughtsman’s studio: dry cardamom, sharpened pencil, a leather chair. Saffron gives it a glow; labdanum and vetiver make it dark and lasting.", "fr": "Grafiet sent l’atelier d’un dessinateur : cardamome sèche, crayon taillé, fauteuil de cuir. Le safran donne la lueur, le labdanum et le vétiver l’ombre et la tenue.", "nl": "Grafiet ruikt naar het atelier van een tekenaar: droge kardemom, geslepen potlood, een leren stoel. Saffraan geeft gloed, labdanum en vetiver maken het donker en blijvend."}', '{"en": ["Graphite accord", "Cardamom"], "fr": ["Accord graphite", "Cardamome"], "nl": ["Grafietakkoord", "Kardemom"]}', '{"en": ["Leather", "Saffron"], "fr": ["Cuir", "Safran"], "nl": ["Leder", "Saffraan"]}', '{"en": ["Labdanum", "Vetiver"], "fr": ["Labdanum", "Vétiver"], "nl": ["Labdanum", "Vetiver"]}', '[{"src": "/images/products/grafiet-1.jpg"}, {"src": "/images/products/grafiet-2.jpg"}, {"src": "/images/products/grafiet-3.jpg"}]', '', '', true, false, false, false, true, 79, 4.7, '2026-10-07 02:00:00+02');
INSERT INTO public.products VALUES ('FP-008', 'limonaia', 'Limonaia', 'casa-solvento', 'unisex', 'edt', 'citrus', '["bright"]', '{"en": "The lemon house at the moment its doors open.", "fr": "La serre aux citronniers, à l’instant où l’on ouvre les portes.", "nl": "De citroenserre op het moment dat de deuren opengaan."}', '{"en": "The peel, leaf and blossom of the lemon tree, without sugar. Basil keeps it green and a breath of neroli makes it sunny. One to wear generously on a warm day.", "fr": "Le zeste, la feuille et la fleur du citronnier, sans sucre. Le basilic garde le tout bien vert et une touche de néroli l’ensoleille. À porter généreusement par temps chaud.", "nl": "Schil, blad en bloesem van de citroen, zonder suiker. Basilicum houdt het groen en een vleug neroli maakt het zonnig. Ideaal om royaal te dragen op een warme dag."}', '{"en": ["Lemon", "Petitgrain"], "fr": ["Citron", "Petit grain"], "nl": ["Citroen", "Petitgrain"]}', '{"en": ["Basil", "Lemon blossom", "Neroli"], "fr": ["Basilic", "Fleur de citronnier", "Néroli"], "nl": ["Basilicum", "Citroenbloesem", "Neroli"]}', '{"en": ["Cedarwood", "White musk"], "fr": ["Cèdre", "Musc blanc"], "nl": ["Cederhout", "Witte musk"]}', '[{"src": "/images/products/limonaia-1.jpg"}, {"src": "/images/products/limonaia-2.jpg"}, {"src": "/images/products/limonaia-3.jpg"}]', '', '', true, false, true, true, true, 85, 4.6, '2026-12-07 01:00:00+01');
INSERT INTO public.products VALUES ('FP-009', 'neroli-sospeso', 'Neroli Sospeso', 'casa-solvento', 'women', 'edt', 'floral', '["bright", "tender"]', '{"en": "Orange blossom suspended in evening air.", "fr": "La fleur d’oranger suspendue dans l’air du soir.", "nl": "Oranjebloesem die blijft hangen in de avondlucht."}', '{"en": "Mandarin and bergamot give the first flash of light. Then neroli and orange blossom open, with a drop of honey that keeps them warm without weighing them down.", "fr": "Mandarine et bergamote donnent le premier éclat. Puis s’ouvrent le néroli et la fleur d’oranger, avec une goutte de miel qui les réchauffe sans les alourdir.", "nl": "Mandarijn en bergamot geven de eerste lichtflits. Daarna openen neroli en oranjebloesem zich, met een druppel honing die ze warm houdt zonder ze zwaar te maken."}', '{"en": ["Mandarin", "Bergamot"], "fr": ["Mandarine", "Bergamote"], "nl": ["Mandarijn", "Bergamot"]}', '{"en": ["Neroli", "Orange blossom"], "fr": ["Néroli", "Fleur d’oranger"], "nl": ["Neroli", "Oranjebloesem"]}', '{"en": ["Honey", "Amber wood", "White musk"], "fr": ["Miel", "Bois ambré", "Musc blanc"], "nl": ["Honing", "Amberhout", "Witte musk"]}', '[{"src": "/images/products/neroli-sospeso-1.jpg"}, {"src": "/images/products/neroli-sospeso-2.jpg"}, {"src": "/images/products/neroli-sospeso-3.jpg"}]', '', '', true, false, false, false, true, 70, 4.4, '2026-10-09 02:00:00+02');
INSERT INTO public.products VALUES ('FP-010', 'pineta', 'Pineta', 'casa-solvento', 'men', 'edt', 'aromatic', '["calm", "nostalgic"]', '{"en": "A pine grove by the sea, hot and full of resin.", "fr": "Une pinède en bord de mer, chaude et pleine de résine.", "nl": "Een dennenbos aan zee, heet en vol hars."}', '{"en": "Rosemary and pine needles, crushed underfoot. Lavender and cypress bring shade, and warm resin with oakmoss gives the scent a classic backbone.", "fr": "Romarin et aiguilles de pin, froissés sous les pas. Lavande et cyprès apportent l’ombre, et la résine chaude mêlée de mousse de chêne donne une colonne vertébrale classique.", "nl": "Rozemarijn en dennennaald, gekneusd onder je schoenen. Lavendel en cipres brengen schaduw, en warme hars met eikenmos geeft de geur een klassieke ruggengraat."}', '{"en": ["Pine needle", "Rosemary"], "fr": ["Aiguille de pin", "Romarin"], "nl": ["Dennennaald", "Rozemarijn"]}', '{"en": ["Lavender", "Cypress"], "fr": ["Lavande", "Cyprès"], "nl": ["Lavendel", "Cipres"]}', '{"en": ["Resin", "Oakmoss"], "fr": ["Résine", "Mousse de chêne"], "nl": ["Hars", "Eikenmos"]}', '[{"src": "/images/products/pineta-1.jpg"}, {"src": "/images/products/pineta-2.jpg"}, {"src": "/images/products/pineta-3.jpg"}]', '', '', true, false, false, false, true, 66, 4.3, '2026-10-10 02:00:00+02');
INSERT INTO public.products VALUES ('FP-011', 'cedar-room', 'Cedar Room', 'studio-halvorn', 'men', 'edp', 'woody', '["bold", "nostalgic"]', '{"en": "Warm wood, tobacco and a room full of books.", "fr": "Bois chaud, tabac et une pièce pleine de livres.", "nl": "Warm hout, tabak en een kamer met veel boeken."}', '{"en": "Nutmeg and bergamot open the door. Inside, everything is cedar: dry, warm and slightly sweet with tobacco leaf. Tonka and vetiver make you want to stay.", "fr": "Muscade et bergamote ouvrent la porte. À l’intérieur, tout est cèdre : sec, chaud, légèrement sucré par la feuille de tabac. Tonka et vétiver donnent envie d’y rester.", "nl": "Nootmuskaat en bergamot openen de deur. Binnen is alles cederhout: droog, warm en een beetje zoet van tabaksblad. Tonka en vetiver zorgen dat je er graag blijft."}', '{"en": ["Nutmeg", "Bergamot"], "fr": ["Muscade", "Bergamote"], "nl": ["Nootmuskaat", "Bergamot"]}', '{"en": ["Cedarwood", "Tobacco leaf"], "fr": ["Cèdre", "Feuille de tabac"], "nl": ["Cederhout", "Tabaksblad"]}', '{"en": ["Tonka bean", "Vetiver"], "fr": ["Fève tonka", "Vétiver"], "nl": ["Tonkaboon", "Vetiver"]}', '[{"src": "/images/products/cedar-room-1.jpg"}, {"src": "/images/products/cedar-room-2.jpg"}, {"src": "/images/products/cedar-room-3.jpg"}]', '', '', true, false, false, true, true, 87, 4.6, '2026-10-11 02:00:00+02');
INSERT INTO public.products VALUES ('FP-012', 'cold-vetiver', 'Cold Vetiver', 'studio-halvorn', 'men', 'edt', 'aromatic', '["calm", "bold"]', '{"en": "Vetiver served cold, with ginger and mint.", "fr": "Un vétiver servi froid, avec gingembre et menthe.", "nl": "Vetiver, koud geserveerd met gember en munt."}', '{"en": "The rooty side of vetiver, drawn sharp and clear. Ginger and mint chill the opening, green tea makes the heart transparent and moss leaves a clean, dry finish.", "fr": "La facette racinaire du vétiver, mais nette et limpide. Gingembre et menthe rafraîchissent l’ouverture, le thé vert rend le cœur transparent et la mousse laisse un fond sec et propre.", "nl": "De wortelachtige kant van vetiver, maar dan strak en helder. Gember en munt koelen de opening af, groene thee maakt het hart transparant en mos geeft een schone, droge afdronk."}', '{"en": ["Ginger", "Mint"], "fr": ["Gingembre", "Menthe"], "nl": ["Gember", "Munt"]}', '{"en": ["Green tea", "Sage"], "fr": ["Thé vert", "Sauge"], "nl": ["Groene thee", "Salie"]}', '{"en": ["Vetiver", "Moss"], "fr": ["Vétiver", "Mousse"], "nl": ["Vetiver", "Mos"]}', '[{"src": "/images/products/cold-vetiver-1.jpg"}, {"src": "/images/products/cold-vetiver-2.jpg"}, {"src": "/images/products/cold-vetiver-3.jpg"}]', '', '', true, false, true, false, true, 72, 4.4, '2026-12-11 01:00:00+01');
INSERT INTO public.products VALUES ('FP-013', 'white-birch', 'White Birch', 'studio-halvorn', 'unisex', 'edp', 'woody', '["calm", "tender"]', '{"en": "Clean linen, birch sap and morning light.", "fr": "Lin propre, sève de bouleau et lumière du matin.", "nl": "Schoon linnen, berkensap en ochtendlicht."}', '{"en": "Aldehydes give the feeling of fresh sheets. Birch sap and orris make the scent light, almost translucent, while sandalwood lingers quietly on the skin.", "fr": "Les aldéhydes évoquent des draps frais. La sève de bouleau et l’iris rendent le parfum léger, presque translucide, tandis que le santal demeure discrètement sur la peau.", "nl": "Aldehyden geven het gevoel van frisse lakens. Berkensap en iris maken de geur licht en bijna doorschijnend, terwijl sandelhout stil op de huid achterblijft."}', '{"en": ["Aldehydes", "Clean linen"], "fr": ["Aldéhydes", "Lin propre"], "nl": ["Aldehyden", "Schoon linnen"]}', '{"en": ["Birch sap", "Orris root"], "fr": ["Sève de bouleau", "Racine d’iris"], "nl": ["Berkensap", "Iriswortel"]}', '{"en": ["Sandalwood", "White musk"], "fr": ["Santal", "Musc blanc"], "nl": ["Sandelhout", "Witte musk"]}', '[{"src": "/images/products/white-birch-1.jpg"}, {"src": "/images/products/white-birch-2.jpg"}, {"src": "/images/products/white-birch-3.jpg"}]', '', '', true, false, false, false, true, 68, 4.5, '2026-10-13 02:00:00+02');
INSERT INTO public.products VALUES ('FP-014', 'ambre-safran', 'Ambre Safran', 'officine-karsame', 'unisex', 'extrait', 'amber', '["bold", "nostalgic"]', '{"en": "Saffron and amber, glowing like late light.", "fr": "Safran et ambre, une lueur de fin de journée.", "nl": "Saffraan en amber die gloeien als laat licht."}', '{"en": "Saffron and cinnamon open warm and dry. Rose adds depth, then amber, benzoin and vanilla spread out like a blanket. One spray is usually enough.", "fr": "Safran et cannelle ouvrent avec une chaleur sèche. La rose donne de la profondeur, puis l’ambre, le benjoin et la vanille se déploient comme une couverture. Une seule vaporisation suffit souvent.", "nl": "Saffraan en kaneel openen warm en droog. Roos geeft diepte, waarna amber, benzoë en vanille zich uitspreiden als een deken. Eén verstuiving is meestal genoeg."}', '{"en": ["Saffron", "Cinnamon"], "fr": ["Safran", "Cannelle"], "nl": ["Saffraan", "Kaneel"]}', '{"en": ["Rose", "Labdanum"], "fr": ["Rose", "Labdanum"], "nl": ["Roos", "Labdanum"]}', '{"en": ["Amber", "Benzoin", "Vanilla"], "fr": ["Ambre", "Benjoin", "Vanille"], "nl": ["Amber", "Benzoë", "Vanille"]}', '[{"src": "/images/products/ambre-safran-1.jpg"}, {"src": "/images/products/ambre-safran-2.jpg"}, {"src": "/images/products/ambre-safran-3.jpg"}]', '', '', true, true, true, false, true, 94, 4.9, '2026-12-13 01:00:00+01');
INSERT INTO public.products VALUES ('FP-015', 'prune-de-minuit', 'Prune de Minuit', 'officine-karsame', 'women', 'edp', 'amber', '["mysterious", "bold"]', '{"en": "Black plum, tuberose and a trace of cocoa.", "fr": "Prune noire, tubéreuse et une touche de cacao.", "nl": "Zwarte pruim, tuberoos en een vleug cacao."}', '{"en": "Ripe, dark fruit with the sheen of liqueur. Tuberose makes it seductive, cocoa and patchouli keep it grown-up. Made for evenings that run later than planned.", "fr": "Un fruit mûr et sombre au reflet de liqueur. La tubéreuse le rend séduisant, le cacao et le patchouli le gardent adulte. Pour les soirées qui finissent plus tard que prévu.", "nl": "Rijp, donker fruit met een glans van likeur. Tuberoos maakt het verleidelijk, cacao en patchoeli houden het volwassen. Gemaakt voor avonden die later worden dan gepland."}', '{"en": ["Black plum", "Blackcurrant"], "fr": ["Prune noire", "Cassis"], "nl": ["Zwarte pruim", "Zwarte bes"]}', '{"en": ["Tuberose", "Rose"], "fr": ["Tubéreuse", "Rose"], "nl": ["Tuberoos", "Roos"]}', '{"en": ["Cocoa", "Patchouli", "Vanilla"], "fr": ["Cacao", "Patchouli", "Vanille"], "nl": ["Cacao", "Patchoeli", "Vanille"]}', '[{"src": "/images/products/prune-de-minuit-1.jpg"}, {"src": "/images/products/prune-de-minuit-2.jpg"}, {"src": "/images/products/prune-de-minuit-3.jpg"}]', '', '', true, false, false, false, true, 77, 4.5, '2026-10-15 02:00:00+02');

INSERT INTO public.settings VALUES ('seeded', 'true');

INSERT INTO public.variants VALUES ('FP-001-30', 'FP-001', 30, 6200, NULL, 14);
INSERT INTO public.variants VALUES ('FP-001-50', 'FP-001', 50, 8900, NULL, 22);
INSERT INTO public.variants VALUES ('FP-001-100', 'FP-001', 100, 12800, NULL, 9);
INSERT INTO public.variants VALUES ('FP-002-50', 'FP-002', 50, 9200, NULL, 18);
INSERT INTO public.variants VALUES ('FP-002-100', 'FP-002', 100, 13400, NULL, 11);
INSERT INTO public.variants VALUES ('FP-003-50', 'FP-003', 50, 8800, NULL, 16);
INSERT INTO public.variants VALUES ('FP-003-100', 'FP-003', 100, 12600, NULL, 7);
INSERT INTO public.variants VALUES ('FP-004-50', 'FP-004', 50, 16500, NULL, 6);
INSERT INTO public.variants VALUES ('FP-005-50', 'FP-005', 50, 13800, NULL, 10);
INSERT INTO public.variants VALUES ('FP-005-100', 'FP-005', 100, 19500, NULL, 5);
INSERT INTO public.variants VALUES ('FP-006-50', 'FP-006', 50, 9800, NULL, 20);
INSERT INTO public.variants VALUES ('FP-006-100', 'FP-006', 100, 14200, NULL, 12);
INSERT INTO public.variants VALUES ('FP-007-50', 'FP-007', 50, 17800, NULL, 3);
INSERT INTO public.variants VALUES ('FP-007-100', 'FP-007', 100, 26500, NULL, 0);
INSERT INTO public.variants VALUES ('FP-008-50', 'FP-008', 50, 5900, NULL, 30);
INSERT INTO public.variants VALUES ('FP-008-100', 'FP-008', 100, 8400, NULL, 24);
INSERT INTO public.variants VALUES ('FP-009-50', 'FP-009', 50, 5400, 6400, 17);
INSERT INTO public.variants VALUES ('FP-009-100', 'FP-009', 100, 7900, 8900, 13);
INSERT INTO public.variants VALUES ('FP-010-50', 'FP-010', 50, 6100, NULL, 19);
INSERT INTO public.variants VALUES ('FP-010-100', 'FP-010', 100, 8800, NULL, 15);
INSERT INTO public.variants VALUES ('FP-011-50', 'FP-011', 50, 8600, NULL, 21);
INSERT INTO public.variants VALUES ('FP-011-100', 'FP-011', 100, 12200, NULL, 14);
INSERT INTO public.variants VALUES ('FP-012-50', 'FP-012', 50, 6800, NULL, 25);
INSERT INTO public.variants VALUES ('FP-012-100', 'FP-012', 100, 9600, NULL, 18);
INSERT INTO public.variants VALUES ('FP-013-50', 'FP-013', 50, 8400, NULL, 12);
INSERT INTO public.variants VALUES ('FP-013-100', 'FP-013', 100, 11900, NULL, 8);
INSERT INTO public.variants VALUES ('FP-014-50', 'FP-014', 50, 18900, NULL, 8);
INSERT INTO public.variants VALUES ('FP-015-50', 'FP-015', 50, 7800, 9200, 11);
INSERT INTO public.variants VALUES ('FP-015-100', 'FP-015', 100, 11200, 12900, 9);

SELECT pg_catalog.setval('drizzle.__drizzle_migrations_id_seq', 2, true);

ALTER TABLE ONLY drizzle.__drizzle_migrations
    ADD CONSTRAINT __drizzle_migrations_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.brands
    ADD CONSTRAINT brands_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.product_categories
    ADD CONSTRAINT product_categories_product_id_category_id_pk PRIMARY KEY (product_id, category_id);

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (token_hash);

ALTER TABLE ONLY public.settings
    ADD CONSTRAINT settings_pkey PRIMARY KEY (key);

ALTER TABLE ONLY public.subscribers
    ADD CONSTRAINT subscribers_pkey PRIMARY KEY (email);

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.variants
    ADD CONSTRAINT variants_pkey PRIMARY KEY (id);

CREATE INDEX items_order ON public.order_items USING btree (order_id);

CREATE UNIQUE INDEX orders_checkout ON public.orders USING btree (checkout_id);

CREATE INDEX orders_email ON public.orders USING btree (email);

CREATE INDEX orders_payment ON public.orders USING btree (payment_ref);

CREATE UNIQUE INDEX orders_token ON public.orders USING btree (access_token);

CREATE UNIQUE INDEX products_slug ON public.products USING btree (slug);

CREATE UNIQUE INDEX reviews_once ON public.reviews USING btree (product_id, order_id);

CREATE INDEX reviews_product ON public.reviews USING btree (product_id);

CREATE UNIQUE INDEX users_email ON public.users USING btree (email);

CREATE INDEX variants_product ON public.variants USING btree (product_id);

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_orders_id_fk FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.product_categories
    ADD CONSTRAINT product_categories_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.product_categories
    ADD CONSTRAINT product_categories_product_id_products_id_fk FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_brand_id_brands_id_fk FOREIGN KEY (brand_id) REFERENCES public.brands(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_product_id_products_id_fk FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.variants
    ADD CONSTRAINT variants_product_id_products_id_fk FOREIGN KEY (product_id) REFERENCES public.products(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.variants ENABLE ROW LEVEL SECURITY;

COMMIT;
