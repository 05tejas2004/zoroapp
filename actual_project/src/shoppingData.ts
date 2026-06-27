import type { ShoppingItem } from './types';

export const SHOPPING_LIST_DATA: ShoppingItem[] = [
  // Supplements
  {
    id: 'sup-01',
    name: 'Omega-3 Fish Oil',
    category: 'supplement',
    description: 'Supports heart and brain health. Rich in EPA and DHA.',
    imageUrl: 'https://placehold.co/150x150/d1fae5/047857?text=Omega-3',
    links: {
      IN: 'https://www.amazon.in/dp/B078Z44J9S?tag=geminihealth-21',
      US: 'https://www.amazon.com/dp/B078Z44J9S?tag=geminihealth-20',
      UK: 'https://www.amazon.co.uk/dp/B078Z44J9S?tag=geminihealth-21',
    },
  },
  {
    id: 'sup-02',
    name: 'Vitamin D3',
    category: 'supplement',
    description: 'Essential for bone health, immune function, and mood regulation.',
    imageUrl: 'https://placehold.co/150x150/fefce8/a16207?text=Vit+D3',
    links: {
      IN: 'https://www.amazon.in/dp/B084332P3N?tag=geminihealth-21',
      US: 'https://www.amazon.com/dp/B084332P3N?tag=geminihealth-20',
      UK: 'https://www.hollandandbarrett.com/shop/product/holland-barrett-vitamin-d3-25ug-100-tablets-60001258',
    },
  },
   {
    id: 'sup-03',
    name: 'Magnesium Glycinate',
    category: 'supplement',
    description: 'Highly absorbable form of magnesium that supports sleep, muscle function, and relaxation.',
    imageUrl: 'https://placehold.co/150x150/e0e7ff/4338ca?text=Mg',
    links: {
      IN: 'https://www.amazon.in/dp/B07KCX2F3J?tag=geminihealth-21',
      US: 'https://www.amazon.com/dp/B07KCX2F3J?tag=geminihealth-20',
      UK: 'https://www.amazon.co.uk/dp/B07KCX2F3J?tag=geminihealth-21',
    },
  },
  // Protein Powders
  {
    id: 'pro-01',
    name: 'Whey Protein Isolate',
    category: 'protein',
    description: 'Fast-absorbing protein for muscle recovery and growth. Low in carbs and fats.',
    imageUrl: 'https://placehold.co/150x150/ccfbf1/0f766e?text=Whey',
    links: {
      IN: 'https://www.healthkart.com/sv/muscleblaze-biozyme-performance-whey/SP-103328',
      US: 'https://www.gnc.com/whey-protein-isolate/386612.html',
      UK: 'https://www.hollandandbarrett.com/shop/product/optimum-nutrition-gold-standard-100-whey-protein-powder-double-rich-chocolate-60093633',
    },
  },
  {
    id: 'pro-02',
    name: 'Plant-Based Protein',
    category: 'protein',
    description: 'A blend of pea, brown rice, and other plant sources. Ideal for vegans and vegetarians.',
    imageUrl: 'https://placehold.co/150x150/f0fdf4/166534?text=Plant',
    links: {
      IN: 'https://www.amazon.in/dp/B084Z1C2Q4?tag=geminihealth-21',
      US: 'https://www.amazon.com/dp/B084Z1C2Q4?tag=geminihealth-20',
      UK: 'https://www.amazon.co.uk/dp/B084Z1C2Q4?tag=geminihealth-21',
    },
  },
    {
    id: 'pro-03',
    name: 'Casein Protein',
    category: 'protein',
    description: 'Slow-digesting protein, perfect for consumption before bed to prevent muscle breakdown.',
    imageUrl: 'https://placehold.co/150x150/eef2ff/4338ca?text=Casein',
    links: {
      IN: 'https://www.healthkart.com/sv/muscleblaze-micellar-casein/SP-46820',
      US: 'https://www.gnc.com/casein-protein/352322.html',
      UK: 'https://www.amazon.co.uk/dp/B002DYJ1EC?tag=geminihealth-21',
    },
  },
  // Herbal Products
  {
    id: 'herb-01',
    name: 'Ashwagandha',
    category: 'herbal',
    description: 'An adaptogenic herb that helps reduce stress and anxiety, and may improve strength.',
    imageUrl: 'https://placehold.co/150x150/f5f5f4/3f3f46?text=Ashwagandha',
    links: {
      IN: 'https://www.amazon.in/dp/B07W3S544M?tag=geminihealth-21',
      US: 'https://www.amazon.com/dp/B07W3S544M?tag=geminihealth-20',
      UK: 'https://www.hollandandbarrett.com/shop/product/holland-barrett-ashwagandha-tablets-300mg-60002061',
    },
  },
  {
    id: 'herb-02',
    name: 'Turmeric Curcumin',
    category: 'herbal',
    description: 'A traditional spice that supports joint health and overall wellness as part of a whole-food protocol.',
    imageUrl: 'https://placehold.co/150x150/fef9c3/b45309?text=Turmeric',
    links: {
      IN: 'https://www.amazon.in/dp/B07H83L88W?tag=geminihealth-21',
      US: 'https://www.amazon.com/dp/B07H83L88W?tag=geminihealth-20',
      UK: 'https://www.amazon.co.uk/dp/B07H83L88W?tag=geminihealth-21',
    },
  },
  {
    id: 'herb-03',
    name: 'Brahmi (Bacopa Monnieri)',
    category: 'herbal',
    description: 'A traditional Ayurvedic herb known for boosting brain function and memory.',
    imageUrl: 'https://placehold.co/150x150/ecfdf5/16a34a?text=Brahmi',
    links: {
      IN: 'https://www.amazon.in/dp/B077BFSY4M?tag=geminihealth-21',
      US: 'https://www.amazon.com/dp/B077BFSY4M?tag=geminihealth-20',
      UK: 'https://www.amazon.co.uk/dp/B077BFSY4M?tag=geminihealth-21',
    },
  },
];