import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import "./admin.css";

const categories = [
  "لانجري",
  "بيجامات وملابس منزلية",
];

export default function Admin() {
  const [session, setSession] = useState(null);
  const [authorized, setAuthorized] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    id: null,
    name: "",
    price: "",
    category: categories[0],
    image_url: "",
    discount: 0,
    is_new: false,
    is_active: true,
  });

  const [image, setImage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      checkSession();
    });

    return () => subscription.unsubscribe();
  }, []);

  async function checkSession() {
    const { data } = await supabase.auth.getSession();

    if (!data.session) {
      setSession(null);
      setAuthorized(false);
      setLoading(false);
      return;
    }

    setSession(data.session);

    console.log("Logged in UID:", data.session.user.id);

console.log("Admin UID:", "80f74a74-0fcf-4875-8bae-9fe38506639d");

    const { data: admin, error } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", data.session.user.id)
      .maybeSingle();

    if (error || !admin) {
  console.log("Admin check error:", error);
  console.log("Admin data:", admin);
  console.log("Logged user:", data.session.user.id);

  setMessage(
    error
      ? "خطأ في التحقق: " + error.message
      : "الحساب غير موجود في جدول الأدمن."
  );

  setAuthorized(false);
  setLoading(false);
  return;
}
    setAuthorized(true);
    await getProducts();
  }

  async function login(e) {
    e.preventDefault();
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage("الإيميل أو كلمة المرور غير صحيحة.");
    } else {
      await checkSession();
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setAuthorized(false);
  }

  async function getProducts() {
    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      setMessage("حصلت مشكلة في تحميل المنتجات.");
    } else {
      setProducts(data || []);
    }

    setLoading(false);
  }

  function updateForm(e) {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function resetForm() {
    setForm({
      id: null,
      name: "",
      price: "",
      category: categories[0],
      image_url: "",
      discount: 0,
      is_new: false,
      is_active: true,
    });

    setImage(null);
  }

  async function saveProduct(e) {
    e.preventDefault();

    if (!form.name || !form.price) {
      setMessage("من فضلك اكتبي اسم المنتج والسعر.");
      return;
    }

    setSaving(true);
    setMessage("");

    let imageUrl = form.image_url;

    if (image) {
      const extension = image.name.split(".").pop();
      const fileName = `${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("products")
        .upload(fileName, image, {
          upsert: true,
        });

      if (uploadError) {
        setMessage("حصلت مشكلة في رفع الصورة. راجعي إعدادات Storage.");
        setSaving(false);
        return;
      }

      const { data } = supabase.storage
        .from("products")
        .getPublicUrl(fileName);

      imageUrl = data.publicUrl;
    }

    const productData = {
      name: form.name,
      price: Number(form.price),
      category: form.category,
      image_url: imageUrl,
      discount: Number(form.discount || 0),
      is_new: form.is_new,
      is_active: form.is_active,
    };

    let result;

    if (form.id) {
      result = await supabase
        .from("products")
        .update(productData)
        .eq("id", form.id);
    } else {
      result = await supabase
        .from("products")
        .insert([productData]);
    }

    if (result.error) {
      setMessage("لم يتم حفظ المنتج. راجعي صلاحيات قاعدة البيانات.");
    } else {
      setMessage("تم حفظ المنتج بنجاح ❤️");
      resetForm();
      await getProducts();
    }

    setSaving(false);
  }

  function editProduct(product) {
    setForm({
      id: product.id,
      name: product.name || "",
      price: product.price || "",
      category: product.category || categories[0],
      image_url: product.image_url || "",
      discount: product.discount || 0,
      is_new: product.is_new || false,
      is_active: product.is_active ?? true,
    });

    setImage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteProduct(id) {
    const confirmed = window.confirm(
      "متأكدة إنك عايزة تحذفي المنتج؟"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage("لم يتم حذف المنتج.");
    } else {
      setMessage("تم حذف المنتج بنجاح.");
      await getProducts();
    }
  }

  if (loading) {
    return (
      <div className="admin-loading">
        جاري التحميل... 🌸
      </div>
    );
  }

  if (!session) {
    return (
      <div className="admin-login" dir="rtl">
        <form onSubmit={login} className="login-card">
          <h1>SAM STORE 🌸</h1>
          <h2>تسجيل دخول الأدمن</h2>

          <input
            type="email"
            placeholder="البريد الإلكتروني"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="كلمة المرور"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {message && <p>{message}</p>}

          <button type="submit">
            دخول لوحة التحكم
          </button>

          <a href="/">
            العودة للمتجر
          </a>
        </form>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="admin-loading" dir="rtl">
        <h2>ليس لديك صلاحية دخول لوحة التحكم.</h2>
        <button onClick={logout}>
          تسجيل الخروج
        </button>
      </div>
    );
  }

  return (
    <div className="admin-page" dir="rtl">

      <header className="admin-header">
        <div>
          <h1>SAM STORE 🌸</h1>
          <p>لوحة تحكم المتجر</p>
        </div>

        <button onClick={logout}>
          تسجيل الخروج
        </button>
      </header>

      <main className="admin-container">

        <div className="admin-stats">
          <div>
            <h3>{products.length}</h3>
            <p>إجمالي المنتجات</p>
          </div>

          <div>
            <h3>
              {products.filter((p) => p.is_active).length}
            </h3>
            <p>منتجات ظاهرة</p>
          </div>
        </div>

        <section className="admin-form">

          <h2>
            {form.id ? "تعديل منتج" : "إضافة منتج جديد"} 💗
          </h2>

          <form onSubmit={saveProduct}>

            <label>اسم المنتج</label>
            <input
              name="name"
              value={form.name}
              onChange={updateForm}
              placeholder="اسم المنتج"
              required
            />

            <label>السعر بالجنيه</label>
            <input
              name="price"
              type="number"
              min="0"
              value={form.price}
              onChange={updateForm}
              placeholder="السعر"
              required
            />

            <label>القسم</label>
            <select
              name="category"
              value={form.category}
              onChange={updateForm}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <label>صورة المنتج</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setImage(e.target.files?.[0] || null)
              }
            />

            {form.image_url && !image && (
              <img
                src={form.image_url}
                alt="صورة المنتج"
                className="admin-preview"
              />
            )}

            {image && (
              <img
                src={URL.createObjectURL(image)}
                alt="معاينة الصورة"
                className="admin-preview"
              />
            )}

            <label>نسبة الخصم %</label>
            <input
              name="discount"
              type="number"
              min="0"
              max="100"
              value={form.discount}
              onChange={updateForm}
            />

            <label className="admin-check">
              <input
                type="checkbox"
                name="is_new"
                checked={form.is_new}
                onChange={updateForm}
              />
              منتج جديد
            </label>

            <label className="admin-check">
              <input
                type="checkbox"
                name="is_active"
                checked={form.is_active}
                onChange={updateForm}
              />
              إظهار المنتج في المتجر
            </label>

            <button type="submit" disabled={saving}>
              {saving ? "جاري الحفظ..." : "حفظ المنتج"}
            </button>

            {form.id && (
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
              >
                إلغاء التعديل
              </button>
            )}

          </form>
        </section>

        {message && (
          <p className="admin-message">{message}</p>
        )}

        <section className="admin-products">

          <h2>إدارة المنتجات 🛍️</h2>

          {products.length === 0 && (
            <p>لا توجد منتجات حاليًا.</p>
          )}

          {products.map((product) => (
            <div className="admin-product" key={product.id}>

              <img
                src={product.image_url}
                alt={product.name}
              />

              <div>
                <h3>{product.name}</h3>
                <p>{product.price} جنيه</p>
                <small>{product.category}</small>
                <p>
                  {product.is_active ? "ظاهر" : "مخفي"}
                </p>
              </div>

              <div className="admin-actions">

                <button onClick={() => editProduct(product)}>
                  تعديل
                </button>

                <button
                  className="delete-button"
                  onClick={() => deleteProduct(product.id)}
                >
                  حذف
                </button>

              </div>
            </div>
          ))}

        </section>

        <a href="/" className="back-store">
          العودة للمتجر
        </a>

      </main>
    </div>
  );
}