<?php

/*
| Build Your Dream Cake — option catalogue and pricing rules.
| This is the single source of truth: the API serves it to the frontend for the
| live estimate, and App\Services\PricingService recomputes every price server-side.
| All prices are editable demonstration values in Philippine pesos.
*/

return [
    'min_lead_days' => 3,

    'shapes' => [
        ['id' => 'round', 'label' => 'Classic Round', 'price' => 0],
        ['id' => 'tall', 'label' => 'Tall Drum', 'price' => 300, 'note' => 'Extra-height Korean-style tier'],
        ['id' => 'square', 'label' => 'Square', 'price' => 150],
        ['id' => 'heart', 'label' => 'Heart', 'price' => 250],
    ],

    'sizes' => [
        ['id' => '4in', 'label' => '4" Bento', 'servings' => '2–4', 'guests' => [1, 4], 'price' => 550, 'factor' => 0.6],
        ['id' => '6in', 'label' => '6" Petite', 'servings' => '8–10', 'guests' => [5, 10], 'price' => 1300, 'factor' => 1.0],
        ['id' => '8in', 'label' => '8" Classic', 'servings' => '14–18', 'guests' => [11, 18], 'price' => 1900, 'factor' => 1.3],
        ['id' => '10in', 'label' => '10" Grand', 'servings' => '22–28', 'guests' => [19, 28], 'price' => 2700, 'factor' => 1.7],
        ['id' => '12in', 'label' => '12" Celebration', 'servings' => '32–40', 'guests' => [29, 40], 'price' => 3600, 'factor' => 2.1],
    ],

    // Extra layers cost a share of the size's base price.
    'layers' => [
        ['id' => 1, 'label' => 'Single layer', 'multiplier' => 0],
        ['id' => 2, 'label' => 'Two layers', 'multiplier' => 0.3],
        ['id' => 3, 'label' => 'Three layers', 'multiplier' => 0.6],
    ],

    'flavors' => [
        ['id' => 'vanilla-bean', 'label' => 'Madagascar Vanilla Bean', 'price' => 0, 'notes' => 'Soft, fragrant, buttery crumb', 'texture' => 'Light & tender', 'pairs' => ['strawberry-compote', 'lemon-curd', 'salted-caramel']],
        ['id' => 'dark-chocolate', 'label' => 'Dark Chocolate', 'price' => 0, 'notes' => '64% cacao, deep and velvety', 'texture' => 'Moist & dense', 'pairs' => ['ganache', 'salted-caramel', 'raspberry']],
        ['id' => 'red-velvet', 'label' => 'Red Velvet', 'price' => 150, 'notes' => 'Mild cocoa, buttermilk tang', 'texture' => 'Velvety & plush', 'pairs' => ['cream-cheese', 'raspberry']],
        ['id' => 'ube-macapuno', 'label' => 'Ube Macapuno', 'price' => 200, 'notes' => 'Purple yam with young coconut strings', 'texture' => 'Chiffon-light', 'pairs' => ['cream-cheese', 'buttercream']],
        ['id' => 'matcha', 'label' => 'Uji Matcha', 'price' => 200, 'notes' => 'Grassy, gently bitter green tea', 'texture' => 'Airy sponge', 'pairs' => ['strawberry-compote', 'buttercream']],
        ['id' => 'lemon-chiffon', 'label' => 'Calamansi-Lemon Chiffon', 'price' => 100, 'notes' => 'Bright citrus, cloud-soft', 'texture' => 'Feather-light', 'pairs' => ['lemon-curd', 'strawberry-compote']],
        ['id' => 'salted-caramel', 'label' => 'Brown Butter Caramel', 'price' => 150, 'notes' => 'Nutty, toasty, sweet-salty', 'texture' => 'Tender & rich', 'pairs' => ['salted-caramel', 'ganache']],
        ['id' => 'earl-grey', 'label' => 'Earl Grey & Honey', 'price' => 150, 'notes' => 'Bergamot and wildflower honey', 'texture' => 'Delicate', 'pairs' => ['lemon-curd', 'buttercream']],
        ['id' => 'pistachio', 'label' => 'Sicilian Pistachio', 'price' => 350, 'notes' => 'Roasted pistachio, a whisper of rose', 'texture' => 'Moist & nutty', 'pairs' => ['raspberry', 'buttercream']],
        ['id' => 'mango', 'label' => 'Carabao Mango Chiffon', 'price' => 150, 'notes' => 'Sweet Philippine mango, summer in a slice', 'texture' => 'Airy chiffon', 'pairs' => ['mango-cream', 'buttercream']],
    ],

    'fillings' => [
        ['id' => 'buttercream', 'label' => 'Vanilla Buttercream', 'price' => 0],
        ['id' => 'ganache', 'label' => 'Dark Chocolate Ganache', 'price' => 150],
        ['id' => 'salted-caramel', 'label' => 'Salted Caramel', 'price' => 120],
        ['id' => 'strawberry-compote', 'label' => 'Strawberry Compote', 'price' => 120],
        ['id' => 'raspberry', 'label' => 'Raspberry Jam', 'price' => 120],
        ['id' => 'lemon-curd', 'label' => 'Lemon Curd', 'price' => 120],
        ['id' => 'mango-cream', 'label' => 'Mango Cream', 'price' => 150],
        ['id' => 'cream-cheese', 'label' => 'Cream Cheese', 'price' => 100],
    ],

    'frostings' => [
        ['id' => 'swiss-meringue', 'label' => 'Swiss Meringue Buttercream', 'price' => 0, 'factor_scaled' => false],
        ['id' => 'whipped', 'label' => 'Light Whipped Cream', 'price' => 0, 'factor_scaled' => false],
        ['id' => 'cream-cheese', 'label' => 'Cream Cheese Frosting', 'price' => 100, 'factor_scaled' => true],
        ['id' => 'ganache', 'label' => 'Ganache Finish', 'price' => 150, 'factor_scaled' => true],
        ['id' => 'semi-naked', 'label' => 'Semi-Naked', 'price' => 0, 'factor_scaled' => false],
        ['id' => 'fondant', 'label' => 'Smooth Fondant', 'price' => 500, 'factor_scaled' => true],
    ],

    'palettes' => [
        ['id' => 'vanilla-cream', 'label' => 'Vanilla Cream', 'colors' => ['#FFF8F0', '#F3E6D3', '#D4B483']],
        ['id' => 'dusty-rose', 'label' => 'Dusty Rose', 'colors' => ['#F6E1E1', '#DCA9AC', '#B97A80']],
        ['id' => 'deep-berry', 'label' => 'Deep Berry', 'colors' => ['#F2D7DC', '#A4506A', '#672D40']],
        ['id' => 'sage-garden', 'label' => 'Sage Garden', 'colors' => ['#EEF1E6', '#B5C2A3', '#6F7F5C']],
        ['id' => 'butter-yellow', 'label' => 'Butter Yellow', 'colors' => ['#FFF6D9', '#F4DE8F', '#D9B95B']],
        ['id' => 'lavender-haze', 'label' => 'Lavender Haze', 'colors' => ['#F1ECF7', '#C9B8E2', '#8D74B5']],
        ['id' => 'baby-blue', 'label' => 'Baby Blue', 'colors' => ['#EAF3FA', '#B9D5EA', '#6E9CC0']],
        ['id' => 'cocoa-noir', 'label' => 'Cocoa Noir', 'colors' => ['#E8DDD5', '#8A6A5C', '#49332C']],
    ],

    'decorations' => [
        ['id' => 'minimal', 'label' => 'Clean Minimalist', 'price' => 0, 'note' => 'Smooth sides, one hand-piped detail'],
        ['id' => 'vintage', 'label' => 'Vintage Lambeth Piping', 'price' => 450, 'note' => 'Layered shells, swags and frills'],
        ['id' => 'buttercream-florals', 'label' => 'Buttercream Florals', 'price' => 550, 'note' => 'Hand-piped roses and leaves'],
        ['id' => 'fresh-florals', 'label' => 'Fresh Edible Florals', 'price' => 800, 'note' => 'Seasonal food-safe blooms'],
        ['id' => 'coquette', 'label' => 'Coquette Ribbons & Bows', 'price' => 350, 'note' => 'Satin-look piped bows and pearls'],
        ['id' => 'drip', 'label' => 'Glossy Drip', 'price' => 250, 'note' => 'Chocolate or caramel drip'],
        ['id' => 'hand-painted', 'label' => 'Hand-Painted Art', 'price' => 900, 'note' => 'Watercolour or gold-leaf brushwork'],
    ],

    'toppings' => [
        ['id' => 'berries', 'label' => 'Fresh berries', 'price' => 250],
        ['id' => 'macarons', 'label' => 'French macarons', 'price' => 300],
        ['id' => 'gold-leaf', 'label' => 'Edible gold leaf', 'price' => 400],
        ['id' => 'pearls', 'label' => 'Sugar pearls', 'price' => 120],
        ['id' => 'chocolate-shards', 'label' => 'Chocolate shards', 'price' => 150],
        ['id' => 'sprinkles', 'label' => 'Confetti sprinkles', 'price' => 80],
        ['id' => 'cherries', 'label' => 'Glazed cherries', 'price' => 150],
        ['id' => 'acrylic-topper', 'label' => 'Custom acrylic topper', 'price' => 350],
        ['id' => 'candles', 'label' => 'Taper candle set', 'price' => 60],
    ],

    'occasions' => ['Birthday', 'Wedding', 'Anniversary', 'Graduation', 'Baby shower', 'Gender reveal', 'Christening', 'Corporate', 'Just because'],

    'message_max' => 40,
];
