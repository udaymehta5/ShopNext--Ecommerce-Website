const token = localStorage.getItem("token");
const userInfo = document.getElementById("userInfo");
const avatar = document.getElementById("avatar");
const productsContainer = document.getElementById("products");
const cartList = document.getElementById("cartList");
const emptyCart = document.getElementById("emptyCart");
const logoutBtn = document.getElementById("logoutBtn");

if (!token) {
  window.location.href = "/";
  throw new Error("Auth token missing. Redirecting to homepage.");
}

const products = [
  { productId: "p1", title: "Wireless Headphones", category: "Electronics", price: 2499, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80" },
  { productId: "p2", title: "Smart Watch", category: "Electronics", price: 3999, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80" },
  { productId: "p3", title: "Bluetooth Speaker", category: "Electronics", price: 1799, image: "https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=900&q=80" },
  { productId: "p4", title: "Gaming Mouse", category: "Electronics", price: 1299, image: "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=80" },
  { productId: "p5", title: "Mechanical Keyboard", category: "Electronics", price: 3299, image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=900&q=80" },
  { productId: "p6", title: "4K Monitor", category: "Electronics", price: 18999, image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80" },
  { productId: "p7", title: "USB-C Hub", category: "Electronics", price: 1199, image: "https://images.unsplash.com/photo-1618410320928-25228d811631?auto=format&fit=crop&w=900&q=80" },
  { productId: "p8", title: "Portable SSD 1TB", category: "Electronics", price: 7499, image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=900&q=80" },
  { productId: "p9", title: "Cotton T-Shirt", category: "Fashion", price: 699, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80" },
  { productId: "p10", title: "Denim Jeans", category: "Fashion", price: 1499, image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80" },
  { productId: "p11", title: "Running Shoes", category: "Fashion", price: 1899, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80" },
  { productId: "p12", title: "Leather Wallet", category: "Fashion", price: 999, image: "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=900&q=80" },
  { productId: "p13", title: "Stylish Sunglasses", category: "Fashion", price: 1299, image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80" },
  { productId: "p14", title: "Casual Jacket", category: "Fashion", price: 2499, image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80" },
  { productId: "p15", title: "Travel Backpack", category: "Fashion", price: 1599, image: "https://images.unsplash.com/photo-1491637639811-60e2756cc1c7?auto=format&fit=crop&w=900&q=80" },
  { productId: "p16", title: "Sports Cap", category: "Fashion", price: 499, image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=80" },
  { productId: "p17", title: "Sofa Cover Set", category: "Home", price: 2199, image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80" },
  { productId: "p18", title: "Table Lamp", category: "Home", price: 899, image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80" },
  { productId: "p19", title: "Wall Clock", category: "Home", price: 799, image: "https://images.unsplash.com/photo-1509048191080-d2e8199f8d29?auto=format&fit=crop&w=900&q=80" },
  { productId: "p20", title: "Dining Set", category: "Home", price: 4599, image: "https://images.unsplash.com/photo-1617104551722-3b2d51366426?auto=format&fit=crop&w=900&q=80" },
  { productId: "p21", title: "Bedsheet Combo", category: "Home", price: 1399, image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80" },
  { productId: "p22", title: "Kitchen Knife Set", category: "Home", price: 1699, image: "https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?auto=format&fit=crop&w=900&q=80" },
  { productId: "p23", title: "Non-stick Pan", category: "Home", price: 1199, image: "https://images.unsplash.com/photo-1584990347449-a48d27112d51?auto=format&fit=crop&w=900&q=80" },
  { productId: "p24", title: "Storage Organizer", category: "Home", price: 699, image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80" },
  { productId: "p25", title: "Face Cleanser", category: "Beauty", price: 399, image: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=900&q=80" },
  { productId: "p26", title: "Moisturizer", category: "Beauty", price: 549, image: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80" },
  { productId: "p27", title: "Perfume Spray", category: "Beauty", price: 899, image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80" },
  { productId: "p28", title: "Hair Dryer", category: "Beauty", price: 1399, image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80" },
  { productId: "p29", title: "Lipstick Set", category: "Beauty", price: 649, image: "https://images.unsplash.com/photo-1583241800698-0369619d5c00?auto=format&fit=crop&w=900&q=80" },
  { productId: "p30", title: "Sunscreen SPF 50", category: "Beauty", price: 499, image: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=900&q=80" },
  { productId: "p31", title: "Yoga Mat", category: "Sports", price: 999, image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80" },
  { productId: "p32", title: "Dumbbell Set", category: "Sports", price: 2399, image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80" },
  { productId: "p33", title: "Cricket Bat", category: "Sports", price: 1999, image: "https://images.unsplash.com/photo-1593766788306-28561086694d?auto=format&fit=crop&w=900&q=80" },
  { productId: "p34", title: "Football", category: "Sports", price: 799, image: "https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=900&q=80" },
  { productId: "p35", title: "Skipping Rope", category: "Sports", price: 299, image: "https://images.unsplash.com/photo-1518310383802-640c2de311b2?auto=format&fit=crop&w=900&q=80" },
  { productId: "p36", title: "Cycling Helmet", category: "Sports", price: 1499, image: "https://images.unsplash.com/photo-1526676037777-05a232554f77?auto=format&fit=crop&w=900&q=80" },
  { productId: "p37", title: "Novel Collection", category: "Books", price: 1299, image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=900&q=80" },
  { productId: "p38", title: "Programming Guide", category: "Books", price: 899, image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80" },
  { productId: "p39", title: "Business Strategy Book", category: "Books", price: 799, image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80" },
  { productId: "p40", title: "Exam Preparation Set", category: "Books", price: 1099, image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80" },
  { productId: "p41", title: "Organic Rice 5kg", category: "Groceries", price: 699, image: "https://images.unsplash.com/photo-1586201375761-83865001e17b?auto=format&fit=crop&w=900&q=80" },
  { productId: "p42", title: "Olive Oil", category: "Groceries", price: 599, image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=80" },
  { productId: "p43", title: "Almond Pack", category: "Groceries", price: 499, image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80" },
  { productId: "p44", title: "Coffee Beans", category: "Groceries", price: 749, image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80" },
  { productId: "p45", title: "Green Tea Bags", category: "Groceries", price: 349, image: "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=900&q=80" },
  { productId: "p46", title: "Protein Bar Box", category: "Groceries", price: 899, image: "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=900&q=80" },
  { productId: "p47", title: "Office Chair", category: "Furniture", price: 5499, image: "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=900&q=80" },
  { productId: "p48", title: "Study Table", category: "Furniture", price: 6299, image: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=900&q=80" },
  { productId: "p49", title: "Indoor Plant", category: "Home", price: 399, image: "https://images.unsplash.com/photo-1463320726281-696a485928c7?auto=format&fit=crop&w=900&q=80" },
  { productId: "p50", title: "Air Purifier", category: "Home", price: 8999, image: "https://images.unsplash.com/photo-1582719478185-32f8f59dca46?auto=format&fit=crop&w=900&q=80" },
];

function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

async function parseApiResponse(response) {
  const raw = await response.text();
  try {
    return JSON.parse(raw);
  } catch (_error) {
    throw new Error(
      `API returned non-JSON response (status ${response.status}). Please restart server and try again.`
    );
  }
}

async function fetchFromPaths(paths, options) {
  let lastResponse = null;
  for (const url of paths) {
    const response = await fetch(url, options);
    if (response.status !== 404) {
      return { response, url };
    }
    lastResponse = response;
  }
  return { response: lastResponse, url: paths[paths.length - 1] };
}

function getLocalCart() {
  try {
    return JSON.parse(localStorage.getItem("cart_local") || "[]");
  } catch (_error) {
    return [];
  }
}

function setLocalCart(items) {
  localStorage.setItem("cart_local", JSON.stringify(items));
}

function renderCart(items) {
  if (!items.length) {
    cartList.innerHTML = "";
    emptyCart.style.display = "block";
    emptyCart.textContent = "Your cart is empty.";
    return;
  }

  emptyCart.style.display = "none";
  cartList.innerHTML = items
    .map((item) => `<li>${item.title} x ${item.quantity} - Rs. ${item.price * item.quantity}</li>`)
    .join("");
}

async function loadProfile() {
  try {
    const { response } = await fetchFromPaths(["/api/user/me", "/api/auth/me"], {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await parseApiResponse(response);
    if (!response.ok) throw new Error(data.message || "Failed to fetch profile.");
    userInfo.textContent = `${data.user.name} (${data.user.email})`;
    if (avatar) {
      avatar.textContent = (data.user.name || "U").trim().charAt(0).toUpperCase();
    }
  } catch (error) {
    let fallbackUser = null;
    try {
      fallbackUser = JSON.parse(localStorage.getItem("user") || "null");
    } catch (_parseError) {
      fallbackUser = null;
    }
    if (fallbackUser?.name && fallbackUser?.email) {
      userInfo.textContent = `${fallbackUser.name} (${fallbackUser.email})`;
      if (avatar) {
        avatar.textContent = fallbackUser.name.trim().charAt(0).toUpperCase();
      }
      return;
    }
    userInfo.textContent = error.message;
  }
}

function renderProducts() {
  productsContainer.innerHTML = products
    .map(
      (product) => `
        <article class="card">
          <img src="${product.image}" alt="${product.title}" />
          <h4>${product.title}</h4>
          <p class="category">${product.category}</p>
          <p class="price">Rs. ${product.price}</p>
          <button class="add-btn" data-product-id="${product.productId}">Add to Cart</button>
        </article>
      `
    )
    .join("");
}

async function loadCart() {
  try {
    const { response } = await fetchFromPaths(["/api/cart"], {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response && response.status !== 404) {
      const data = await parseApiResponse(response);
      if (!response.ok) throw new Error(data.message || "Failed to load cart.");
      setLocalCart(data.items || []);
      renderCart(data.items || []);
      return;
    }

    renderCart(getLocalCart());
  } catch (error) {
    renderCart(getLocalCart());
    emptyCart.textContent = `Cart API unavailable. Showing saved cart.`;
  }
}

productsContainer.addEventListener("click", async (event) => {
  const button = event.target.closest(".add-btn");
  if (!button) return;

  const product = products.find((item) => item.productId === button.dataset.productId);
  if (!product) return;

  try {
    const { response } = await fetchFromPaths(["/api/cart/add", "/api/cart"], {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(product),
    });
    if (!response || response.status === 404) {
      const localItems = getLocalCart();
      const existing = localItems.find((item) => item.productId === product.productId);
      if (existing) existing.quantity += 1;
      else localItems.push({ ...product, quantity: 1 });
      setLocalCart(localItems);
      await loadCart();
      return;
    }

    const data = await parseApiResponse(response);
    if (!response.ok) throw new Error(data.message || "Unable to add product.");
    await loadCart();
  } catch (error) {
    alert(error.message);
  }
});

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/";
});

renderProducts();
loadProfile();
loadCart();
