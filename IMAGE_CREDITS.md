# Image credits and licences

Every photograph on the Whisk & Reverie demo site comes from [Unsplash](https://unsplash.com) and is used under the
[Unsplash License](https://unsplash.com/license): free for commercial and non-commercial use, no permission needed.
The licence does not require attribution, but every photographer is credited anyway: on each product page, on the
About page (`/about#credits`, generated live from `GET /api/credits`) and in this file.

Images load from Unsplash's own CDN (`images.unsplash.com`) with `auto=format`, so browsers receive WebP or AVIF
at the requested width, lazy-loaded with alt text. Nothing is scraped or hotlinked from Pinterest or any other site.

**These are placeholders.** They illustrate a demonstration catalogue and are not photos of Whisk & Reverie cakes.
Before launch, replace them with your own photography in **Studio → Products → Photos**, and update the credit field
(leave it blank for your own photos).

**Removed assets.** The previous version of this repository shipped images in `frontend/src/assets/` whose source and
licence could not be established. They were removed in the redesign and are not used anywhere.

Source of truth: `backend/database/data/catalog.json` (products and brand photos; brand photos are also referenced in
`frontend/src/lib/content.js`).

| Used for | Unsplash photo | Photographer | Description |
|---|---|---|---|
| Brand / hero | [photo-1535141192574-5d4897c12636](https://images.unsplash.com/photo-1535141192574-5d4897c12636) | [@alexagornago](https://unsplash.com/@alexagornago) | Three-tier vanilla wedding cake crowned with berries |
| Brand / about baker | [photo-1625489461079-bcfdfe726d51](https://images.unsplash.com/photo-1625489461079-bcfdfe726d51) | [@arsham_baseri](https://unsplash.com/@arsham_baseri) | Baker piping cream onto pastry shells |
| Brand / about archive | [photo-1680171267594-f7913762b662](https://images.unsplash.com/photo-1680171267594-f7913762b662) | [@mhnsw](https://unsplash.com/@mhnsw) | Black-and-white photo of a baker decorating a tiered cake |
| Brand / dessert table | [photo-1765946026563-4f9db06eb328](https://images.unsplash.com/photo-1765946026563-4f9db06eb328) | [@jonathanborba](https://unsplash.com/@jonathanborba) | Dessert table set up outdoors under a tree |
| Brand / celebration | [photo-1758024375455-36e741cb5c8f](https://images.unsplash.com/photo-1758024375455-36e741cb5c8f) | [@anniespratt](https://unsplash.com/@anniespratt) | Woman cutting a birthday cake with guests watching |
| Midnight Sparkler Cake | [photo-1619318249303-5a4535d864e4](https://images.unsplash.com/photo-1619318249303-5a4535d864e4) | [@niloofarfk](https://unsplash.com/@niloofarfk) | Dark chocolate birthday cake with a number topper and a lit sparkler |
| Rosette Chocolate Celebration | [photo-1606983340126-99ab4feaa64a](https://images.unsplash.com/photo-1606983340126-99ab4feaa64a) | [@stephen2002](https://unsplash.com/@stephen2002) | Chocolate cake piped with buttercream roses and Happy Birthday lettering |
| Candlelight Berry Chantilly | [photo-1545696563-af8f6ec2295a](https://images.unsplash.com/photo-1545696563-af8f6ec2295a) | [@anetakpawlik](https://unsplash.com/@anetakpawlik) | White frosted birthday cake topped with berries and lit candles |
| Confetti Berry Birthday | [photo-1779265306346-fc51686d5bf6](https://images.unsplash.com/photo-1779265306346-fc51686d5bf6) | [@wesleyshen](https://unsplash.com/@wesleyshen) | White cake topped with strawberries and colourful sprinkles |
| Strawberry Milk Drip Cake | [photo-1677840147140-252adb9ca347](https://images.unsplash.com/photo-1677840147140-252adb9ca347) | [@joshuaglass](https://unsplash.com/@joshuaglass) | Pink drip cake with white frosting and fresh strawberries |
| Ivory Garden Wedding Cake | [photo-1761671613315-53157f91d0f8](https://images.unsplash.com/photo-1761671613315-53157f91d0f8) | [@godz1](https://unsplash.com/@godz1) | Three-tier white wedding cake with blush roses and greenery |
| Ivory Garden Wedding Cake | [photo-1761671613300-438394c79d79](https://images.unsplash.com/photo-1761671613300-438394c79d79) | [@godz1](https://unsplash.com/@godz1) | Close view of an ivory wedding cake decorated with pink roses and leaves |
| Calla Lily Tiers | [photo-1771305145464-01a595836294](https://images.unsplash.com/photo-1771305145464-01a595836294) | [@karie3](https://unsplash.com/@karie3) | Elegant white tiered wedding cake with calla lilies |
| Fig & Honey Naked Wedding Cake | [photo-1565661834013-d196ca46e14e](https://images.unsplash.com/photo-1565661834013-d196ca46e14e) | [@sugercoatit](https://unsplash.com/@sugercoatit) | Three-tier semi-naked cake topped with fresh figs |
| Berry Crown Wedding Cake | [photo-1535141192574-5d4897c12636](https://images.unsplash.com/photo-1535141192574-5d4897c12636) | [@alexagornago](https://unsplash.com/@alexagornago) | Three-tier vanilla cake crowned with blueberries and strawberries |
| Forever Love Note Bento | [photo-1762950350879-650b940db566](https://images.unsplash.com/photo-1762950350879-650b940db566) | [@muneerok](https://unsplash.com/@muneerok) | Small lunchbox cake piped with hearts, held in two hands |
| Raspberry Glaze Petite | [photo-1761637604698-0f9e9d3278ee](https://images.unsplash.com/photo-1761637604698-0f9e9d3278ee) | [@chriscreations__](https://unsplash.com/@chriscreations__) | Small pink mousse cake topped with a raspberry and red glaze |
| Little Cloud Bento | [photo-1640506054499-2b040ca19023](https://images.unsplash.com/photo-1640506054499-2b040ca19023) | [@elnazasadi](https://unsplash.com/@elnazasadi) | Small white minimalist cake with a single lit candle |
| Cherry Lambeth Cake | [photo-1692623615620-b48b8dba0fc8](https://images.unsplash.com/photo-1692623615620-b48b8dba0fc8) | [@paulinaka](https://unsplash.com/@paulinaka) | Vintage Lambeth-piped cake topped with glazed cherries |
| Cherry Lambeth Cake | [photo-1692623438129-2949d20ca82e](https://images.unsplash.com/photo-1692623438129-2949d20ca82e) | [@paulinaka](https://unsplash.com/@paulinaka) | Side view of piped buttercream frills and cherries on a vintage cake |
| Cherry Lambeth Cake | [photo-1692640848099-325af9b3f75f](https://images.unsplash.com/photo-1692640848099-325af9b3f75f) | [@paulinaka](https://unsplash.com/@paulinaka) | White vintage cake with two cherries on top |
| Seafoam & Rose Vintage Tier | [photo-1604413191066-4dd20bedf486](https://images.unsplash.com/photo-1604413191066-4dd20bedf486) | [@davidholifield](https://unsplash.com/@davidholifield) | Two-tier pastel vintage cake with pink piped rosettes |
| Pink Frill Vintage | [photo-1597520595747-23260411dc4e](https://images.unsplash.com/photo-1597520595747-23260411dc4e) | [@davidholifield](https://unsplash.com/@davidholifield) | Pink ruffled vintage cake on a stand surrounded by matching cupcakes |
| Gilded Pearl Vintage | [photo-1693059740560-21151639561f](https://images.unsplash.com/photo-1693059740560-21151639561f) | [@pixelperfectmom](https://unsplash.com/@pixelperfectmom) | White cake with gold piped decorations |
| Butter Blossom Korean Cake | [photo-1697320846048-43f9631634c6](https://images.unsplash.com/photo-1697320846048-43f9631634c6) | [@cfiler](https://unsplash.com/@cfiler) | Small white cake with peach piped flowers on a clear stand |
| Pastel Palette Cake | [photo-1761296152332-88ada22be48a](https://images.unsplash.com/photo-1761296152332-88ada22be48a) | [@roamincolor](https://unsplash.com/@roamincolor) | Round cake cut into eight pastel-coloured slices |
| Pistachio Ripple Cake | [photo-1759769583882-556d39191357](https://images.unsplash.com/photo-1759769583882-556d39191357) | [@___atmos](https://unsplash.com/@___atmos) | Green cake with ripple frosting and gold pearls |
| Rosebud Korean Cake | [photo-1788240357882-cd75f945a19d](https://images.unsplash.com/photo-1788240357882-cd75f945a19d) | [@cherstve_pechivo](https://unsplash.com/@cherstve_pechivo) | White cake decorated with pink frosting roses and green leaves |
| English Garden Floral | [photo-1563910930658-1907bfa80f42](https://images.unsplash.com/photo-1563910930658-1907bfa80f42) | [@kelseycurtis](https://unsplash.com/@kelseycurtis) | Round cake decorated with a cascade of pastel buttercream flowers |
| Wildflower Meadow Cake | [photo-1522230046400-f477ad22e637](https://images.unsplash.com/photo-1522230046400-f477ad22e637) | [@thomasw](https://unsplash.com/@thomasw) | Cake covered in multicoloured sugar flowers |
| Blush Peony Cake | [photo-1629389861081-43cc4f172b0c](https://images.unsplash.com/photo-1629389861081-43cc4f172b0c) | [@leilyian](https://unsplash.com/@leilyian) | White cake topped with pink flowers |
| Midnight Ganache Pearl | [photo-1602351447937-745cb720612f](https://images.unsplash.com/photo-1602351447937-745cb720612f) | [@__kaouther_](https://unsplash.com/@__kaouther_) | Layered chocolate mousse cake with ganache drips and sugar pearls |
| Black Forest Reverie | [photo-1606890737304-57a1ca8a5b62](https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62) | [@jacob225](https://unsplash.com/@jacob225) | Three-layer chocolate cake with cream, dark cherries and red glaze |
| Cherry Cordial Layer Cake | [photo-1768260732302-12822bd6427b](https://images.unsplash.com/photo-1768260732302-12822bd6427b) | [@hybridstorytellers](https://unsplash.com/@hybridstorytellers) | Slice of chocolate layer cake with cream and a cherry |
| Cherry Cordial Layer Cake | [photo-1768260731727-275f15ed2556](https://images.unsplash.com/photo-1768260731727-275f15ed2556) | [@hybridstorytellers](https://unsplash.com/@hybridstorytellers) | Chocolate cake slice with whipped cream and a cherry on a plate |
| Chocolate Bark Petite Trio | [photo-1702323213598-2b715d326919](https://images.unsplash.com/photo-1702323213598-2b715d326919) | [@maeblack](https://unsplash.com/@maeblack) | Three petite chocolate cakes wrapped in chocolate bark on white pedestals |
| Chocolate Bark Petite Trio | [photo-1702323213511-5fcdb27738d4](https://images.unsplash.com/photo-1702323213511-5fcdb27738d4) | [@maeblack](https://unsplash.com/@maeblack) | Group of three chocolate bark cakes on pedestals |
| Old-Fashioned Fudge Bundt | [photo-1541783245831-57d6fb0926d3](https://images.unsplash.com/photo-1541783245831-57d6fb0926d3) | [@mat_graphik](https://unsplash.com/@mat_graphik) | Chocolate bundt cake on a dark background |
| Summer Fruit Tart Cake | [photo-1508736375612-66c03035c629](https://images.unsplash.com/photo-1508736375612-66c03035c629) | [@allenrad](https://unsplash.com/@allenrad) | Round cake topped with kiwi, strawberries and assorted fresh fruit |
| Citrus & Berry Naked Cake | [photo-1488477304112-4944851de03d](https://images.unsplash.com/photo-1488477304112-4944851de03d) | [@karlygomez](https://unsplash.com/@karlygomez) | Two-layer naked cake topped with citrus slices and strawberries |
| Mixed Berry Mousse Cake | [photo-1761637604927-e3656dc81383](https://images.unsplash.com/photo-1761637604927-e3656dc81383) | [@chriscreations__](https://unsplash.com/@chriscreations__) | Slice of layered berry mousse cake topped with fresh berries |
| Mixed Berry Mousse Cake | [photo-1761637604809-735817ea2bd2](https://images.unsplash.com/photo-1761637604809-735817ea2bd2) | [@chriscreations__](https://unsplash.com/@chriscreations__) | Layered mousse cake slice with berries on top |
| Strawberry Shortcake Cloud | [photo-1615735487485-e52b9af610c1](https://images.unsplash.com/photo-1615735487485-e52b9af610c1) | [@anetvob](https://unsplash.com/@anetvob) | Slice of strawberry layer cake on a plate |
| Burnt Basque Cheesecake | [photo-1759303380841-55c09244fd2b](https://images.unsplash.com/photo-1759303380841-55c09244fd2b) | [@kimick](https://unsplash.com/@kimick) | Slice of burnt basque cheesecake on a wooden tray |
| Blueberry Cloud Cheesecake | [photo-1779282833204-076de40e621f](https://images.unsplash.com/photo-1779282833204-076de40e621f) | [@vasanthkumar333](https://unsplash.com/@vasanthkumar333) | Round cheesecake with dark berry topping and a missing slice |
| Blueberry Cloud Cheesecake | [photo-1779282159217-226d9e831c03](https://images.unsplash.com/photo-1779282159217-226d9e831c03) | [@vasanthkumar333](https://unsplash.com/@vasanthkumar333) | Slice of cheesecake with blueberry topping |
| Strawberry Swirl Cheesecake | [photo-1578775887804-699de7086ff9](https://images.unsplash.com/photo-1578775887804-699de7086ff9) | [@khlebnikovayulia](https://unsplash.com/@khlebnikovayulia) | Cheesecake slice with pink strawberry topping |
| Café New York Cheesecake | [photo-1676300185983-d5f242babe34](https://images.unsplash.com/photo-1676300185983-d5f242babe34) | [@orkunorcan](https://unsplash.com/@orkunorcan) | Slice of New York cheesecake beside a cup of coffee |
| Golden Heart Anniversary | [photo-1712615966845-62b79e9829f6](https://images.unsplash.com/photo-1712615966845-62b79e9829f6) | [@xicanayork93](https://unsplash.com/@xicanayork93) | Gold-frosted cake with a heart and piped lettering |
| Forever Blooms Two-Tier | [photo-1581745069539-1e60d7f965f4](https://images.unsplash.com/photo-1581745069539-1e60d7f965f4) | [@davidholifield](https://unsplash.com/@davidholifield) | Two-tier white cake topped with purple and pink flowers |
| Champagne Strawberry Tier | [photo-1623428454614-abaf00244e52](https://images.unsplash.com/photo-1623428454614-abaf00244e52) | [@madseneqvist](https://unsplash.com/@madseneqvist) | White tiered cake with fresh strawberries and flowers |
| Ruby Milestone Red Velvet | [photo-1635117492718-695a17a5977a](https://images.unsplash.com/photo-1635117492718-695a17a5977a) | [@silversurfer79](https://unsplash.com/@silversurfer79) | Red velvet cake with white frosting, berries and a number topper |
| Honors Chocolate Drip | [photo-1626263468007-a9e0cf83f1ac](https://images.unsplash.com/photo-1626263468007-a9e0cf83f1ac) | [@syedmaaz904](https://unsplash.com/@syedmaaz904) | Chocolate drip cake topped with sandwich cookies |
| Commencement Cookie Cake | [photo-1549312142-d1b299cfe034](https://images.unsplash.com/photo-1549312142-d1b299cfe034) | [@jamer1961](https://unsplash.com/@jamer1961) | White frosted cake on a stand with cookies |
| Dean's List Red Velvet | [photo-1687877858381-e98c32796861](https://images.unsplash.com/photo-1687877858381-e98c32796861) | [@cherka](https://unsplash.com/@cherka) | Three-layer red velvet cake topped with berries |
| Velvet Heart Petite | [photo-1771129859451-26dd3fa2e757](https://images.unsplash.com/photo-1771129859451-26dd3fa2e757) | [@kapoorparas28](https://unsplash.com/@kapoorparas28) | Small heart-shaped red velvet cake held in two hands |
| Candlelit Heart Cake | [photo-1765150399819-ed5b9e13ff1b](https://images.unsplash.com/photo-1765150399819-ed5b9e13ff1b) | [@lauraduranozoria](https://unsplash.com/@lauraduranozoria) | Heart-shaped cake with lit candles being held |
| Vintage Sweetheart Cake | [photo-1677256267417-2d84da95887f](https://images.unsplash.com/photo-1677256267417-2d84da95887f) | [@rhamely](https://unsplash.com/@rhamely) | Red heart-shaped cake with white piping on a wooden table |
| Unicorn Daydream Set | [photo-1553710120-23dd1551da41](https://images.unsplash.com/photo-1553710120-23dd1551da41) | [@joshua_hoehne](https://unsplash.com/@joshua_hoehne) | Unicorn rainbow birthday cake with assorted-colour candles |
| Rainbow Sprinkle Party | [photo-1741969494234-7d4bcd1002ab](https://images.unsplash.com/photo-1741969494234-7d4bcd1002ab) | [@mo_onkar](https://unsplash.com/@mo_onkar) | Colourful rainbow-decorated birthday cake |
| Teddy's First Birthday | [photo-1709212804876-f72a1fb1a69f](https://images.unsplash.com/photo-1709212804876-f72a1fb1a69f) | [@icedcocoa](https://unsplash.com/@icedcocoa) | White cake with a white teddy bear on top |
| Hidden Rainbow Layer Cake | [photo-1622576890453-8e50b6f7d5b0](https://images.unsplash.com/photo-1622576890453-8e50b6f7d5b0) | [@ademarino92](https://unsplash.com/@ademarino92) | Rainbow layer cake with a slice cut out |
| Hidden Rainbow Layer Cake | [photo-1622576897152-a2c731e59e6e](https://images.unsplash.com/photo-1622576897152-a2c731e59e6e) | [@ademarino92](https://unsplash.com/@ademarino92) | Colourful layer cake decorated with sprinkles |
| Pastel Party Cupcakes | [photo-1778904912387-f9d856a8526a](https://images.unsplash.com/photo-1778904912387-f9d856a8526a) | [@thefrostedcakestudio](https://unsplash.com/@thefrostedcakestudio) | Cupcakes with pastel frosting and colourful sprinkles |
| Hazelnut Praline Cupcakes | [photo-1603532648955-039310d9ed75](https://images.unsplash.com/photo-1603532648955-039310d9ed75) | [@wachalala](https://unsplash.com/@wachalala) | Chocolate cupcake topped with hazelnut cream, chocolate drizzle and a truffle |
| Pink Rosette Cupcakes | [photo-1599785209796-786432b228bc](https://images.unsplash.com/photo-1599785209796-786432b228bc) | [@saracervera](https://unsplash.com/@saracervera) | Cupcake with pink icing and a strawberry on top |
| Pink Rosette Cupcakes | [photo-1599785209707-a456fc1337bb](https://images.unsplash.com/photo-1599785209707-a456fc1337bb) | [@saracervera](https://unsplash.com/@saracervera) | Pink frosted cupcakes on a white background |
| Red Velvet Cupcakes | [photo-1610851467358-e2a4a5804335](https://images.unsplash.com/photo-1610851467358-e2a4a5804335) | [@wenography](https://unsplash.com/@wenography) | Red velvet cupcakes with white icing |
| Red Velvet Cupcakes | [photo-1610851467752-80063fc47290](https://images.unsplash.com/photo-1610851467752-80063fc47290) | [@wenography](https://unsplash.com/@wenography) | Rows of cupcakes topped with cream cheese icing |
| Peppermint Noel Chocolate | [photo-1759128019642-b6bd7de582ef](https://images.unsplash.com/photo-1759128019642-b6bd7de582ef) | [@seamsunbiased](https://unsplash.com/@seamsunbiased) | Chocolate cake with crushed peppermint topping |
| Winter Citrus & Rosemary | [photo-1777426224524-794948c3980b](https://images.unsplash.com/photo-1777426224524-794948c3980b) | [@cohenberg](https://unsplash.com/@cohenberg) | Cake with frosting, orange slices and rosemary |
| Matcha Spring Layer | [photo-1759324351433-c5a1063f8ac6](https://images.unsplash.com/photo-1759324351433-c5a1063f8ac6) | [@olsemaj](https://unsplash.com/@olsemaj) | Slice of layered matcha cake with chocolate drizzle |
| Noel Tiered Showpiece | [photo-1714386351168-2567bc57efad](https://images.unsplash.com/photo-1714386351168-2567bc57efad) | [@sweetlavender](https://unsplash.com/@sweetlavender) | Multi-tiered Christmas cake displayed in a window |
| The Reverie | [photo-1620525429871-81919b5bd668](https://images.unsplash.com/photo-1620525429871-81919b5bd668) | [@dalspictures](https://unsplash.com/@dalspictures) | Three-tier white cake decorated with pink flowers and gold metallic brushstrokes |
| Champagne Rose Signature | [photo-1582180834946-f3d376b18376](https://images.unsplash.com/photo-1582180834946-f3d376b18376) | [@davidholifield](https://unsplash.com/@davidholifield) | Pink rosette cake on a white cake stand |
| Strawberry Rouge Signature | [photo-1622621746668-59fb299bc4d7](https://images.unsplash.com/photo-1622621746668-59fb299bc4d7) | [@sannka](https://unsplash.com/@sannka) | Red glazed strawberry cake on a white plate |

76 images from 61 photographers.
