/* Seoul Sip — Complete Official Menu Data (exact items & INR prices from café board) */
window.SEOUL_SIP_MENU = [
  {
    id: 'espresso-corner',
    title: 'Espresso Corner',
    subtitle: 'Pulled fresh on our Italian Elektra espresso machine',
    groups: [
      {
        name: 'Hot Coffee',
        tag: 'Hot',
        items: [
          { name: 'Espresso', price: 89, desc: 'Pure single-origin shot with rich hazelnut crema.' },
          { name: 'Americano', price: 99, desc: 'Bold double espresso lengthened over silky hot water.' },
          { name: 'Cappuccino', price: 109, desc: 'Balanced espresso, steamed milk, and velvet micro-foam.' },
          { name: 'Flat White', price: 119, desc: 'Double ristretto folded into glossy, textured milk.' },
          { name: 'Latte', price: 119, desc: 'Smooth espresso topped with creamy steamed milk.' },
          { name: 'Doppio', price: 119, desc: 'Double shot of freshly ground dark-roast Arabica.' },
          { name: 'Macchiato', price: 119, desc: 'Intense espresso marked with a dollop of warm foam.' },
          { name: 'Dark Mocha', price: 119, desc: 'Rich dark cocoa melted into fresh espresso and milk.' },
          { name: 'Hot Chocolate', price: 129, desc: 'Indulgent Belgian-style thick cocoa, steamed velvety smooth.' },
          { name: 'Affogato', price: 139, desc: 'Hot espresso poured live over chilled artisanal vanilla cream.', special: true },
          { name: 'Pistachio Affogato', price: 149, desc: 'Roasted Sicilian pistachio cream drowned in fresh hot espresso.', special: true }
        ]
      },
      {
        name: 'Iced Espresso & Latte',
        tag: 'Iced',
        items: [
          { name: 'Iced Latte', price: 129, desc: 'Chilled milk poured over crystal ice and double espresso.' },
          { name: 'Iced Spanish Latte', price: 139, desc: 'Sweetened condensed cream swirled with bold chilled espresso.', special: true },
          { name: 'Iced Mocha', price: 139, desc: 'Bittersweet chocolate and espresso shaken over ice.' },
          { name: 'Iced Caramel Latte', price: 149, desc: 'Golden butter-caramel ribbons layered with cold latte.' },
          { name: 'Iced Hazelnut Latte', price: 149, desc: 'Toasted Piedmont hazelnut notes fused with iced espresso.' },
          { name: 'Coffee Cran', price: 149, desc: 'Bright ruby cranberry sparkle crowned with fresh espresso.', special: true },
          { name: 'Iced Coconut Espresso', price: 149, desc: 'Tropical chilled coconut water & cream topped with espresso.' },
          { name: 'Tiramisu Latte', price: 159, desc: 'Mascarpone cold foam, cocoa dust, and velvety iced latte.', special: true },
          { name: 'Jaago', price: 179, desc: 'Our signature high-craft Seoul Sip house espresso elixir.', special: true }
        ]
      }
    ]
  },
  {
    id: 'icetea-matcha',
    title: 'Ice Tea, Matcha & Frappe',
    subtitle: 'Ceremonial Japanese matcha, fruit botanicals & blended classics',
    groups: [
      {
        name: 'Ice Tea',
        tag: 'Chilled',
        items: [
          { name: 'Lemon Ice Tea', price: 89, desc: 'Crisp brewed tea brightened with zesty fresh lemon.' },
          { name: 'Peach Ice Tea', price: 89, desc: 'Sun-ripened orchard peach infused into chilled tea.' },
          { name: 'Blueberry Ice Tea', price: 89, desc: 'Juicy wild blueberry botanical blend over ice.' },
          { name: 'Blackcurrant Ice Tea', price: 89, desc: 'Deep tart blackcurrant steeped with cold-brewed tea.' },
          { name: 'Raspberry Ice Tea', price: 89, desc: 'Bright ruby raspberry refresher with clean tea finish.' },
          { name: 'Watermelon Ice Tea', price: 89, desc: 'Crisp summer watermelon cooler infused with iced tea.' },
          { name: 'Mango Ice Tea', price: 89, desc: 'Lush tropical Alphonso mango swirled in chilled tea.' },
          { name: 'Hibiscus Ice Tea', price: 89, desc: 'Floral crimson hibiscus petals brewed vibrant and tart.', special: true }
        ]
      },
      {
        name: 'Matcha',
        tag: 'Ceremonial',
        items: [
          { name: 'Hot Matcha Latte', price: 219, desc: 'Hand-whisked ceremonial green matcha with velvety warm milk.' },
          { name: 'Iced Matcha Latte', price: 219, desc: 'Earthy emerald matcha layered over crystal ice and milk.' },
          { name: 'Iced Matcha - Strawberry Cold Foam', price: 229, desc: 'Ceremonial iced matcha crowned with blush strawberry cloud foam.', special: true },
          { name: 'Coconut Matcha Cloud', price: 249, desc: 'Chilled coconut base topped with whipped emerald matcha cloud.', special: true }
        ]
      },
      {
        name: 'Frappe',
        tag: 'Blended',
        items: [
          { name: 'Java Chip Frappe', price: 169, desc: 'Creamy coffee frappe studded with crunchy dark chocolate chips.' },
          { name: 'Hazelnut Frappe', price: 169, desc: 'Silky ice-blended coffee infused with roasted hazelnut.' },
          { name: 'Irish Frappe', price: 169, desc: 'Velvety non-alcoholic Irish cream coffee frost.' },
          { name: 'Vanilla Frappe', price: 169, desc: 'Fragrant Madagascar vanilla bean blended smooth and frosty.' },
          { name: 'Double Choco Frappe', price: 179, desc: 'Decadent double-fudge chocolate frost with rich cocoa drizzle.' },
          { name: 'White Mocha Frappe', price: 179, desc: 'Silky white chocolate ganache blended with espresso and ice.' }
        ]
      }
    ]
  },
  {
    id: 'blended-mocktails',
    title: 'Blended Ice Drinks & Mocktails',
    subtitle: 'Handcrafted cold coffees, thick shakes & Monin botanical coolers',
    groups: [
      {
        name: 'Cold Coffee',
        tag: 'Signature',
        items: [
          { name: 'Classic Cold Coffee', price: 99, desc: 'Our beloved thick, frothy café-style chilled coffee.' },
          { name: 'Caramel Cold Coffee', price: 119, desc: 'Creamy cold coffee laced with salted golden caramel.' },
          { name: 'Hazelnut Cold Coffee', price: 129, desc: 'Nutty toasted hazelnut blended into smooth cold coffee.' },
          { name: 'Brewed Cold Coffee', price: 149, desc: 'Slow-steeped craft cold brew shaken silky over ice.', special: true }
        ]
      },
      {
        name: 'Shakes',
        tag: 'Thick',
        items: [
          { name: 'Chocolate Shake', price: 119, desc: 'Classic velvety dark cocoa thick shake.' },
          { name: 'Kitkat Shake', price: 129, desc: 'Crisp chocolate wafer crunch whipped into creamy milk.' },
          { name: 'Oreo Shake', price: 129, desc: 'Crushed dark chocolate cookies swirled into thick cream.' },
          { name: 'Pistachio Shake', price: 139, desc: 'Rich roasted pistachio cream blended to nutty perfection.' },
          { name: 'Brownie Shake', price: 149, desc: 'Warm fudgy chocolate brownie blended right into the glass.' },
          { name: 'Lotus Biscoff Shake', price: 159, desc: 'Caramelized spiced Biscoff cookie butter thick shake.', special: true }
        ]
      },
      {
        name: 'Mocktails',
        tag: 'Sparkling',
        items: [
          { name: 'Classic Mojito', price: 129, desc: 'Muddled garden mint, fresh lime, and crisp sparkling fizz.' },
          { name: 'Blue Lagoon', price: 129, desc: 'Vibrant citrus blue curaçao sparkler over crushed ice.' },
          { name: 'Pina Colada', price: 139, desc: 'Creamy tropical coconut and golden pineapple chiller.' },
          { name: 'Blueberry Mojito', price: 139, desc: 'Fresh mint fizz muddled with sweet-tart blueberries.' },
          { name: 'Kiwi Mojito', price: 139, desc: 'Zingy emerald kiwi cooler finished with lime and mint.' },
          { name: 'Coconut Cloud', price: 149, desc: 'Dreamy airy coconut refresher with velvety cream cloud.', special: true },
          { name: 'Gulabo', price: 149, desc: 'Fragrant damask rose & ruby berry botanical house refresher.', special: true },
          { name: 'Mango Punch', price: 149, desc: 'Sun-kissed mango nectar lifted with sparkling citrus fizz.' }
        ]
      }
    ]
  },
  {
    id: 'desserts',
    title: 'Artisanal Desserts',
    subtitle: 'Flaky French-style viennoiserie & rich chocolate bakes',
    groups: [
      {
        name: 'Fresh Bakery & Cakes',
        tag: 'Sweet',
        items: [
          { name: 'Butter Croissant', price: 129, desc: 'Golden, flaky honeycomb-layered all-butter pastry baked warm.' },
          { name: 'Chocolate Croissant', price: 149, desc: 'Crisp laminated croissant wrapped around dark chocolate batons.' },
          { name: 'Truffle Pastry', price: 199, desc: 'Multi-layer dark chocolate ganache sponge finished glossy.' },
          { name: 'Lotus Biscoff Cheesecake', price: 199, desc: 'Velvety baked cheesecake crowned with Biscoff spread & biscuit.', special: true },
          { name: 'Chocolate Walnut Cake Slice', price: 99, desc: 'Moist dark chocolate crumb studded with toasted walnuts.' },
          { name: 'Chocolate Brookie', price: 99, desc: 'Fudgy brownie center baked inside a chewy chocolate cookie.' },
          { name: 'Brownie', price: 119, desc: 'Gooey, crackle-top dark chocolate brownie served warm.', special: true }
        ]
      }
    ]
  }
];

