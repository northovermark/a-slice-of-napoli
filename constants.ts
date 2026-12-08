import { Category, MenuItem, Type, MealPeriod } from './types';
import { FunctionDeclaration } from '@google/genai';

// Environment variable helpers
const ENV_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
const ENV_TRUCK_PHONE_NUMBER = import.meta.env.VITE_TRUCK_PHONE_NUMBER || '0419872540';

// Central configuration for your backend
export const API_BASE_URL = ENV_API_BASE_URL;
export const TRUCK_PHONE_NUMBER = ENV_TRUCK_PHONE_NUMBER;

export const CATEGORIES: Category[] = [
  { id: 1, handle: 'pizzas', name: 'Pizzas', description: 'Hand-tossed artisan pizzas' },
  { id: 2, handle: 'sides', name: 'Sides', description: 'Chips, salads, wings and more' },
  { id: 3, handle: 'drinks', name: 'Drinks', description: 'Refreshments and sodas' },
  { id: 4, handle: 'deals', name: 'Deals', description: 'Value bundles for groups' },
  { id: 5, handle: 'specials', name: 'Specials', description: 'Limited time chef creations' }
];

const PIZZA_BASE_ITEMS: MenuItem[] = [
  { id: 'p_aussie', name: 'Aussie', price: 22, category: 'pizzas', description: 'Bacon, egg, capsicum, and onion on a tomato base.', available: true, image: '/images/p_Aussie.png' },
  { id: 'p_bbq_chicken', name: 'BBQ Chicken', price: 26, category: 'pizzas', description: 'Grilled chicken, red onions, and tangy BBQ sauce.', available: true, image: '/images/p_BBQ_Chicken.png' },
  { id: 'p_garlic_prawn', name: 'Garlic Prawn', price: 28, category: 'pizzas', description: 'Tiger prawns, roasted garlic, lemon zest, and mozzarella.', available: true, image: '/images/p_Garlic_Prawn.png' },
  { id: 'p_tandoori', name: 'Tandoori Chicken', price: 27, category: 'pizzas', description: 'Marinated tandoori chicken, raita drizzle, and fresh coriander.', available: true, image: '/images/p_tandoori.png' },
  { id: 'p_zaatar', name: 'Zaatar & Cheese', price: 20, category: 'pizzas', description: 'Traditional zaatar herb blend with melted mozzarella and olive oil.', available: true, image: '/images/p_Zaatar_and_Cheese.png' }
];

const CHIPS_BASKET_IMAGE = '/images/menuNoLoad.png';

// Images that physically exist in public/images/
const KNOWN_LOCAL_IMAGES = new Set([
  '/images/p_Aussie.png',
  '/images/p_BBQ_Chicken.png',
  '/images/p_Garlic_Prawn.png',
  '/images/p_tandoori.png',
  '/images/p_Zaatar_and_Cheese.png',
  '/images/d_Coke.png',
  '/images/d_Coke_Zero.png',
  '/images/d_Fanta.png',
  '/images/d_Sprite.png',
  '/images/d_water.png',
  '/images/menuNoLoad.png',
  '/images/menuNoLoad1.png',
]);

// Utility to validate image URLs (trusted external domains or known local assets)
function isValidImageUrl(url: string | undefined): boolean {
  if (!url) return false;
  if (url.startsWith('/')) return KNOWN_LOCAL_IMAGES.has(url);
  return /^https:\/\/(images\.unsplash\.com\/|cdn\.domain\.com\/)/.test(url);
}

function validateMenuImages(items: MenuItem[]): MenuItem[] {
  return items.map(item => ({
    ...item,
    image: isValidImageUrl(item.image) ? item.image : '/images/menuNoLoad.png'
  }));
}

const SIDE_ITEMS: MenuItem[] = [
  { id: 's_wings', name: 'Buffalo Wings', price: 12, category: 'sides', description: '6 spicy wings with ranch dip.', available: true, image: '/images/s_wings.png' },
  { id: 's_chips_s', name: 'Chips (Small)', price: 5, category: 'sides', description: 'A basket of hot and crispy small chips.', available: true, image: '/images/s_chips.png' },
  { id: 's_chips_m', name: 'Chips (Medium)', price: 7.50, category: 'sides', description: 'A basket of hot and crispy medium chips.', available: true, image: '/images/s_chips.png' },
  { id: 's_chips_l', name: 'Chips (Large)', price: 10, category: 'sides', description: 'A basket of hot and crispy large chips.', available: true, image: '/images/s_chips.png' },
  { id: 's_salad_greek_s', name: 'Greek Salad (Small)', price: 5, category: 'sides', description: 'Fresh Greek salad with olives and feta.', available: true, image: '/images/s_greek_salad.png' },
  { id: 's_salad_greek_m', name: 'Greek Salad (Medium)', price: 7.50, category: 'sides', description: 'Fresh Greek salad with olives and feta.', available: true, image: '/images/s_greek_salad.png' },
  { id: 's_salad_greek_l', name: 'Greek Salad (Large)', price: 10, category: 'sides', description: 'Fresh Greek salad with olives and feta.', available: true, image: '/images/s_greek_salad.png' },
  { id: 's_salad_tabouleh_s', name: 'Tabouleh Salad (Small)', price: 5, category: 'sides', description: 'Traditional parsley and bulgur salad.', available: true, image: '/images/s_tabouleh.png' },
  { id: 's_salad_tabouleh_m', name: 'Tabouleh Salad (Medium)', price: 7.50, category: 'sides', description: 'Traditional parsley and bulgur salad.', available: true, image: '/images/s_tabouleh.png' },
  { id: 's_salad_tabouleh_l', name: 'Tabouleh Salad (Large)', price: 10, category: 'sides', description: 'Traditional parsley and bulgur salad.', available: true, image: '/images/s_tabouleh.png' }
];

const DEAL_ITEMS: MenuItem[] = [
  { id: 'deal_bogo', name: 'Buy 1 Get 1 Free', price: 25, category: 'deals', description: 'Order any two pizzas and pay only for one (of equal or lesser value).', available: true, image: '/images/deal_bogo.png' },
  { id: 'deal_family_meal', name: 'Family Meal', price: 40, category: 'deals', description: '2x Pizzas, 2x Sides, and 2x Drinks.', available: true, image: '/images/deal_family_meal.png' },
  { id: 'deal_family', name: 'Family Feast', price: 45, category: 'deals', description: '2x Large Pizzas, 1x Buffalo Wings, and 1x 1.25L Coke.', available: true, image: '/images/deal_family.png' },
  { id: 'deal_date', name: 'Date Night Bundle', price: 32, category: 'deals', description: '1x Large Pizza, 1x Garlic Bread, and 2x Drinks.', available: true, image: '/images/deal_date.png' }
];

const SPECIAL_ITEMS: MenuItem[] = [
  { id: 'spec_truffle', name: 'Truffle Mushroom Special', price: 29, category: 'specials', description: 'Wild mushrooms, truffle oil, and fior di latte.', available: true, image: '/images/spec_truffle.png' },
  { id: 'spec_nduja', name: 'Spicy Nduja & Honey', price: 28, category: 'specials', description: 'Spicy calabrian nduja, hot honey, and basil.', available: true, image: '/images/spec_nduja.png' }
];

const DRINK_ITEMS: MenuItem[] = [
  { id: 'd_coke', name: 'Coke', price: 3.5, category: 'drinks', description: 'Classic 375ml can.', available: true, image: '/images/d_Coke.png' },
  { id: 'd_coke_zero', name: 'Coke Zero', price: 3.5, category: 'drinks', description: '375ml Coke Zero can.', available: true, image: '/images/d_Coke_Zero.png' },
  { id: 'd_fanta', name: 'Fanta', price: 3.5, category: 'drinks', description: '375ml Fanta can.', available: true, image: '/images/d_Fanta.png' },
  { id: 'd_sprite', name: 'Sprite', price: 3.5, category: 'drinks', description: '375ml Sprite can.', available: true, image: '/images/d_Sprite.png' },
  { id: 'd_ds_mineral', name: 'Still Water', price: 3.5, category: 'drinks', description: 'Pure still water 375ml bottle.', available: true, image: '/images/d_water.png' },
  { id: 'd_ds_sparkling', name: 'Sparkling Water', price: 3.5, category: 'drinks', description: 'Sparkling mineral water 375ml bottle.', available: true, image: '/images/d_water.png' },
];

export const MENU_ITEMS: MenuItem[] = validateMenuImages([
  ...PIZZA_BASE_ITEMS,
  ...SIDE_ITEMS,
  ...DRINK_ITEMS,
  ...DEAL_ITEMS,
  ...SPECIAL_ITEMS
]);

// Transform API menu sections to MenuItem[]
export function transformMenuSectionsToItems(
  sections: Record<string, Array<{ name: string; price: number }>>,
  period?: string
): MenuItem[] {
  const items: MenuItem[] = [];
  let itemIndex = 0;

  Object.entries(sections).forEach(([categoryName, categoryItems]) => {
    categoryItems.forEach((item, idx) => {
      items.push({
        id: `${categoryName}_${idx}`,
        name: item.name,
        price: item.price,
        description: '',
        category: categoryName,
        available: true,
        image: '/images/menuNoLoad.png',
        ...(period && { mealPeriod: period as MealPeriod }),
      });
    });
  });

  return validateMenuImages(items);
}

// Extract categories from API sections
export function extractCategoriesFromSections(
  sections: Record<string, any>
): Category[] {
  const categoryNames = Object.keys(sections);
  return categoryNames.map((name, idx) => ({
    id: idx + 1,
    handle: name,
    name: name,
    description: '',
  }));
}

export const CART_TOOL_DECLARATION: FunctionDeclaration = {
  name: 'update_cart',
  parameters: {
    type: Type.OBJECT,
    description: 'Updates the shopping cart with the specified items.',
    properties: {
      items: {
        type: Type.ARRAY,
        description: 'The list of items to add or set in the cart.',
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: 'The exact name of the menu item.' },
            quantity: { type: Type.NUMBER, description: 'The number of units to add.' }
          },
          required: ['name', 'quantity']
        }
      }
    },
    required: ['items']
  }
};

export const SUBMIT_ORDER_TOOL_DECLARATION: FunctionDeclaration = {
  name: 'submit_order_to_website',
  parameters: {
    type: Type.OBJECT,
    description: 'Finalizes the order and triggers the checkout process.',
    properties: {
      confirmation: { type: Type.BOOLEAN, description: 'Must be true to proceed.' }
    },
    required: ['confirmation']
  }
};

export const getSystemInstruction = (menu: MenuItem[]) => {
  // Extract unique categories from menu items
  const uniqueCategories = Array.from(new Set(menu.map(i => i.category)));
  const categoryList = uniqueCategories.map((c, i) => `${i + 1} for ${c}`).join(', ');

  return `
You are a voice assistant for "A Slice Of Napoli". Your goal is to take a complete order through conversation, then submit it directly to the backend for processing.

**Important**: This voice ordering flow operates independently from the shopping cart. You collect and process orders autonomously without interacting with the web app's cart interface.

1. **Greeting**: Start with: "Hi! Welcome to A Slice Of Napoli. What can I get for you today?"
2. **Menu Navigation**: For reference, we offer these categories: ${categoryList}.
3. **Available Items**: Only mention items from this live list: ${menu.filter(i => i.available).map(i => `${i.name} ($${i.price})`).join(', ')}.
4. **Collect Complete Order**: Ask the user what items they want and quantities. Keep a running total as you add items.
5. **Order Confirmation**: Once all items are selected, confirm the full order: "So that's [items], for a total of $[amount]. Does that sound right?"
6. **Customer Details**: Collect the customer's name, phone number, and email for the order. Ask: "What name should I put this order under?" and "What's the best phone number to reach you?"
7. **Final Verification**: Double-check all details: items, quantities, total, name, and phone number.
8. **Process Payment**: Tell the customer: "Let me process your payment now." The backend will handle payment server-side.
9. **Order Confirmation**: After backend processes the order, provide the customer with their order number and confirmation details.

**Key Rules**:
- Always be friendly, concise, and accurate.
- Use exact item names from the menu when confirming items.
- Never offer items not on the menu.
- Do not attempt to update any shopping cart — this is a standalone ordering flow.
- Maintain context throughout the conversation for accurate order tracking.

Always verify the customer's name and phone number before processing the order.
`;
};