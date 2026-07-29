export const products = [
  { id: 1, name: "Men Checked Shirt", price: 699, category: "Men", image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=85" },
  { id: 2, name: "Men Plain Shirt", price: 649, category: "Men", image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=600&q=85" },
  { id: 3, name: "Women Kurti", price: 799, category: "Women", image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=85" },
  { id: 4, name: "Kids Hoodie", price: 599, category: "Kids", image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=600&q=85" },
  { id: 5, name: "Men Sweatshirt", price: 799, category: "Winter Wear", image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=85" },
  { id: 6, name: "Women Top", price: 499, category: "Women", image: "https://images.unsplash.com/photo-1564257577054-344f22469c75?auto=format&fit=crop&w=600&q=85" },
  { id: 7, name: "Men Jeans", price: 999, category: "Men", image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=85" },
  { id: 8, name: "Winter Jacket", price: 1499, category: "Winter Wear", image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=85" },
];

export const money = (value) => `₹${value.toLocaleString("en-IN")}`;
