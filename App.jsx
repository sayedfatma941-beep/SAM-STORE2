import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import Admin from "./admin";
import "./App.css";

const categories = [
"الكل",
"لانجري",
"بيجامات وملابس منزلية",
"أحدث المنتجات",
"العروض والخصومات",
];

function Store() {
const [activeCategory, setActiveCategory] = useState("الكل");
const [search, setSearch] = useState("");
const [cart, setCart] = useState([]);
const [products, setProducts] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

useEffect(() => {
getProducts();
}, []);

async function getProducts() {
setLoading(true);
setError("");

const { data, error } = await supabase
  .from("products")
  .select("*")
  .eq("is_active", true);

if (error) {
  console.error(error);
  setError("حصلت مشكلة في تحميل المنتجات.");
} else {
  setProducts(data || []);
}

setLoading(false);

}

const filteredProducts = products.filter((product) => {
let matchesCategory = true;

if (activeCategory === "أحدث المنتجات") {
  matchesCategory = product.is_new === true;
} else if (activeCategory === "العروض والخصومات") {
  matchesCategory = Number(product.discount || 0) > 0;
} else if (activeCategory !== "الكل") {
  matchesCategory = product.category === activeCategory;
}

const matchesSearch = product.name
  ?.toLowerCase()
  .includes(search.toLowerCase());

return matchesCategory && matchesSearch;

});

const addToCart = (product) => {
setCart([...cart, product]);
};

const orderOnWhatsApp = () => {
const message = cart
.map((item) => item.name + " - " + item.price + " EGP")
.join("\n");

const total = cart.reduce(
  (sum, item) => sum + Number(item.price || 0),
  0
);

const text = encodeURIComponent(
  "SAM STORE Order\n" + message + "\nTotal: " + total + " EGP"
);

window.open(
  "https://wa.me/201112174597?text=" + text,
  "_blank"
);

};

return (
<div className="store" dir="rtl">
<div className="top-bar">
أهلاً بيكي في SAM STORE 🌸
</div>

  <header className="header">
    <a className="logo" href="#">
      SAM <span>STORE</span>
      <small>BEAUTY IN EVERY DETAIL</small>
    </a>

    <nav>
      <a href="#home">الرئيسية</a>
      <a href="#products">المنتجات</a>
      <a href="#products">العروض</a>
      <a href="#contact">تواصلي معنا</a>
    </nav>

    <button className="cart-button">
      🛒 السلة ({cart.length})
    </button>
  </header>

  <main>
    <section className="hero" id="home">
      <div className="hero-content">
        <span className="hero-label">WELCOME TO SAM STORE</span>

        <h1>
          اختاري جمالك
          <br />
          <span>على ذوقك 🌷</span>
        </h1>

        <p>
          اكتشفي أجمل اللانجري والبيجامات
          <br />
          واختاري إطلالتك المفضلة.
        </p>

        <a href="#products" className="main-button">
          تسوقي الآن
        </a>
      </div>

      <div className="hero-decoration">🌸</div>
    </section>

    <section className="categories-section">
      <h2>تسوقي حسب الأقسام</h2>
      <p>اختاري القسم المفضل ليكي</p>

      <div className="category-list">
        {categories.map((category) => (
          <button
            key={category}
            className={
              activeCategory === category
                ? "category active"
                : "category"
            }
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
    </section>

    <section className="products-section" id="products">
      <div className="section-heading">
        <div>
          <h2>اختياراتنا ليكي 💗</h2>
          <p>اكتشفي أحدث منتجات SAM STORE</p>
        </div>

        <input
          type="search"
          placeholder="ابحثي عن منتج..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading && (
        <p className="empty">جاري تحميل المنتجات... 🌸</p>
      )}

      {error && <p className="empty">{error}</p>}

      {!loading && !error && (
        <>
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <img
                  src={product.image_url}
                  alt={product.name}
                />

                <div className="product-info">
                  <span className="product-category">
                    {product.category}
                  </span>

                  <h3>{product.name}</h3>

                  <strong>{product.price} جنيه</strong>

                  {Number(product.discount || 0) > 0 && (
                    <p>
                      خصم {product.discount}%
                    </p>
                  )}

                  <button onClick={() => addToCart(product)}>
                    أضيفي للسلة 🛒
                  </button>
                </div>
              </article>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <p className="empty">
              مفيش منتجات في القسم ده حاليًا 🌸
            </p>
          )}
        </>
      )}
    </section>

    {cart.length > 0 && (
      <section className="cart-section">
        <h2>سلة مشترياتك 🛍️</h2>

        {cart.map((item, index) => (
          <p key={index}>
            {item.name} — {item.price} جنيه
          </p>
        ))}

        <h3>
          الإجمالي:{" "}
          {cart.reduce(
            (sum, item) => sum + Number(item.price || 0),
            0
          )}{" "}
          جنيه
        </h3>

        <button onClick={orderOnWhatsApp}>
          تأكيد الطلب عبر WhatsApp 💚
        </button>
      </section>
    )}

    <section className="contact-section" id="contact">
      <h2>إحنا مستنيين طلبك 💕</h2>
      <p>اختاري طريقة التواصل المناسبة ليكي</p>

      <div className="contact-buttons">
        <a
          href="https://wa.me/201112174597"
          target="_blank"
          rel="noreferrer"
          className="whatsapp"
        >
          WhatsApp 💚
        </a>

        <a
          href="https://www.facebook.com/share/g/1CQmmns9uR/"
          target="_blank"
          rel="noreferrer"
          className="facebook"
        >
          Facebook 💙
        </a>
      </div>
    </section>
  </main>

  <footer>
    <h2>SAM STORE 🌸</h2>
    <p>شكراً لاختيارك لينا ❤️</p>
    <small>© 2026 SAM STORE - All Rights Reserved</small>
  </footer>
</div>

);
}

export default function App() {
  const currentPath = String(window.location.pathname || "").replace(/\/+$/, "");
  if (currentPath.endsWith("/admin")) {
    return <Admin />;
  }

  return <Store />;
}