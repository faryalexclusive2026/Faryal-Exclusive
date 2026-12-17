// Pages that search engines and AI assistants can read without JavaScript:
//   /catalog                 all products and prices
//   /p/123                   one product
//   /collection/sarees       one collection
//   /sitemap-products.xml    list of every product page
// Everything is read live from Supabase (the same public key the website already uses).
const SUPABASE_URL = "https://iuturwbelrhwtdijuesg.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml1dHVyd2JlbHJod3RkaWp1ZXNnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE4MjEzNDYsImV4cCI6MjEwNzM5NzM0Nn0.yW9_YWocaIPeL0rqy5mtnKZo5qWzHDTMDyCpjS2j_FE";
const SITE = "https://www.faryalexclusive.com";
const NAME = "Faryal Exclusive";
const WHATSAPP = "https://wa.me/message/FCLR2FNZDITIG1";

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const money = v => "Rs. " + Number(v || 0).toLocaleString("en-US");
const jsonLd = data => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
const label = v => { const t = String(v || "").trim(); return t ? t[0].toUpperCase() + t.slice(1) : "Other"; };
const stockOf = p => String(p.stock || "").trim();
const inStock = p => stockOf(p).toLowerCase() !== "out of stock";
const items = n => `${n} ${n === 1 ? "item" : "items"}`;

// Same discount rule as the shop pages, so search results show the price customers pay
const salePrice = p => {
  const price = Number(p.price) || 0, pct = Math.round(Number(p.sale_percent) || 0);
  return pct > 0 && pct <= 90 ? Math.round(price * (100 - pct) / 100) : price;
};

const listed = p => p.is_listed !== false;
const same = (a, b) => String(a || "").trim().toLowerCase() === b.toLowerCase();
const COLLECTIONS = [
  { slug: "festive", name: "Festive & Wedding Collection", title: "Party Wear & Wedding Dresses for Women in Pakistan",
    intro: "Party wear and wedding dresses for women: embroidered suits, sarees and maxis.", has: p => same(p.collection, "Festive Collection") },
  { slug: "winter", name: "Winter Collection", title: "Ladies Winter Suits & Winter Dresses in Pakistan",
    intro: "Ladies winter suits and winter dresses, including dhanak and velvet, many with shawls.", has: p => same(p.collection, "Winter Collection") },
  { slug: "three-piece", name: "3 Piece Suits", title: "3 Piece Suits for Ladies - Embroidered, Online in Pakistan",
    intro: "Embroidered 3 piece suits for ladies: shirt, trouser and dupatta or shawl.", has: p => same(p.subcategory, "Three Piece") },
  { slug: "two-piece", name: "2 Piece Suits", title: "2 Piece Suits for Women in Pakistan",
    intro: "Two piece outfits for women.", has: p => same(p.subcategory, "Two Piece") },
  { slug: "sarees", name: "Sarees", title: "Net Sarees for Wedding & Party Wear in Pakistan",
    intro: "Embroidered net sarees for weddings and party wear.", has: p => same(p.subcategory, "Sarees") },
  { slug: "maxis", name: "Maxis", title: "Embroidered Maxi Dresses for Women in Pakistan",
    intro: "Embroidered maxis for weddings and festive events.", has: p => same(p.subcategory, "Maxis") },
  { slug: "velvet", name: "Velvet Suits", title: "Velvet Suit Designs for Women in Pakistan",
    intro: "Velvet suits and velvet shawl outfits for winter and festive wear.", has: p => /\bvelvet\b/i.test(p.name) },
  { slug: "dhanak", name: "Dhanak Suits", title: "Dhanak Suits for Women - Ladies Winter Suits",
    intro: "Dhanak winter suits for ladies, many with wool shawls.", has: p => /\bdhanak\b/i.test(p.name) },
  { slug: "chiffon", name: "Chiffon Suits", title: "Embroidered Chiffon Suits in Pakistan",
    intro: "Embroidered chiffon suits and outfits with chiffon dupattas for party wear.", has: p => /\bchiffon\b/i.test(p.name) },
  { slug: "organza", name: "Organza Suits", title: "Embroidered Organza Suits in Pakistan",
    intro: "Outfits with embroidered organza for party and festive wear.", has: p => /\borganza\b/i.test(p.name) },
  { slug: "shamoz-silk", name: "Shamoz Silk Dresses", title: "Shamoz Silk Dresses for Women in Pakistan",
    intro: "Embroidered shamoz silk suits and kaftans for women.", has: p => /\bshamoz\b/i.test(p.name) }
];
const collectionLinks = () => COLLECTIONS.map(c => `<a href="/collection/${c.slug}">${esc(c.name)}</a>`).join("");

const grid = list => `<ul class="grid">${list.map(p => {
  const image = images(p)[0];
  return `<li><a href="/p/${esc(p.id)}">${image ? `<img src="${esc(image)}" alt="${esc(p.name)}" width="300" height="400" loading="lazy">` : ""}<span>${esc(p.name)}</span><b>${money(salePrice(p))}${inStock(p) ? "" : " (Out of Stock)"}</b></a></li>`;
}).join("")}</ul>`;

function images(p) {
  let list = p.images;
  if (typeof list === "string") { try { list = JSON.parse(list); } catch (e) { list = [list]; } }
  const out = (Array.isArray(list) ? list : []).filter(Boolean).map(path => {
    let clean = String(path).trim();
    if (/^https?:\/\//i.test(clean)) return clean;
    clean = clean.replace(/^\/+/, "");
    if (clean.toLowerCase().startsWith("product/")) clean = clean.slice(8);
    return `${SUPABASE_URL}/storage/v1/object/public/Product/${clean.split("/").map(encodeURIComponent).join("/")}`;
  });
  if (!out.length && p.image_url) out.push(p.image_url);
  return out;
}

async function read(query) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${query}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }
  });
  if (!response.ok) throw new Error("Database answered " + response.status);
  return response.json();
}

const FAQ = [
  ["How much is delivery?", "Delivery costs Rs. 99 anywhere in Pakistan with Cash on Delivery, and is free when you pay online with Easypaisa."],
  ["How can you pay?", "You can pay by Cash on Delivery or by Easypaisa."],
  ["Where do you deliver?", "Faryal Exclusive offers nationwide delivery in Pakistan."],
  ["Can you return or exchange an order?", "Yes, there is a 7-day return and exchange option. Message us on WhatsApp to start one."],
  ["How do you order?", "Add a product to your bag, open checkout, and enter your name, phone number and delivery address."]
];

function layout({ title, description, path, schema, body, image }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${esc(path)}">
<meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${esc(path)}">
<meta property="og:image" content="${esc(image || SITE + "/logo.png")}">
<link rel="icon" type="image/png" href="/logo-mobile.png">
${schema.map(jsonLd).join("\n")}
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:#f8f4ed;color:#17130d;font:15px/1.65 Montserrat,Arial,sans-serif}
a{color:inherit}
header,footer{background:#050504;color:#f7a80c;padding:16px;text-align:center}
header a,footer a{text-decoration:none;display:inline-block;margin:2px 10px}
.name{font:500 24px "Playfair Display",Georgia,serif;letter-spacing:2px;display:block}
main{max-width:1040px;margin:0 auto;padding:26px 16px 48px}
h1,h2,h3{font-family:"Playfair Display",Georgia,serif;font-weight:500;line-height:1.35}
h1{font-size:27px;margin-bottom:10px}
h2{font-size:21px;margin:32px 0 8px}
h3{font-size:16px;margin:16px 0 4px}
table{width:100%;border-collapse:collapse;background:#fff;font-size:13px}
th,td{padding:9px 6px;border-bottom:1px solid #e3d8c1;text-align:left}
td+td{white-space:nowrap}
@media(max-width:480px){table{font-size:11px}}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px;list-style:none}
.grid li{background:#fff;border:1px solid #e3d8c1;border-radius:14px;overflow:hidden;font-size:12.5px}
.grid a{text-decoration:none;display:block;height:100%}
.grid img{width:100%;aspect-ratio:3/4;object-fit:cover;display:block}
.grid span,.grid b{display:block;padding:6px 10px}
.photos{display:flex;gap:10px;overflow-x:auto;margin:14px 0}
.photos img{height:min(62vh,520px);max-width:86vw;object-fit:contain;background:#fff;border-radius:14px}
.btn{display:inline-block;background:#f7a80c;color:#050504;font-weight:700;text-decoration:none;padding:13px 24px;border-radius:30px;margin:14px 8px 0 0}
.text{white-space:pre-line;overflow-wrap:anywhere}
.faq{margin-top:32px;background:#fff;border:1px solid #e3d8c1;border-radius:18px;padding:0 16px}
.faq summary{cursor:pointer;padding:14px 0;font-weight:700}
.faq h3{margin:0;padding-top:12px;border-top:1px solid #e3d8c1}
.faq p{padding:4px 0 12px}
.wa-float{position:fixed;right:16px;bottom:16px;width:56px;height:56px;border-radius:50%;background:#25D366;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(0,0,0,.35);z-index:50}
</style>
</head>
<body>
<header><a class="name" href="/">${NAME}</a><a href="/">Home</a><a href="/catalog">All products and prices</a><a href="${WHATSAPP}">WhatsApp</a></header>
<main>
${body}
</main>
<footer><a href="/">${NAME}</a><a href="/catalog">All products</a>${collectionLinks()}<a href="/privacy.html">Privacy Policy</a><a href="/terms.html">Terms</a><a href="${WHATSAPP}">Contact on WhatsApp</a></footer>
<a class="wa-float" href="${WHATSAPP}" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp"><svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></a>
</body>
</html>`;
}

const faqHtml = () => `<details class="faq"><summary>Questions before ordering</summary>${FAQ.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}</details>`;

function priceStats(list) {
  const prices = list.map(salePrice).filter(n => n > 0).sort((a, b) => a - b);
  if (!prices.length) return null;
  const mid = Math.floor(prices.length / 2);
  const median = prices.length % 2 ? prices[mid] : Math.round((prices[mid - 1] + prices[mid]) / 2);
  return { count: prices.length, low: prices[0], high: prices[prices.length - 1], median };
}

function groupBy(list, pick) {
  const groups = new Map();
  list.forEach(item => {
    const name = pick(item);
    if (!name) return;
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(item);
  });
  return [...groups].sort((a, b) => b[1].length - a[1].length);
}

function catalogPage(products) {
  const available = products.filter(inStock);
  const categories = groupBy(available, p => label(p.category));
  const summary = categories.map(([name, list]) => {
    const s = priceStats(list);
    return s ? `${name}: ${items(s.count)}, ${money(s.low)} to ${money(s.high)}` : "";
  }).filter(Boolean).join(". ");

  const rows = groupBy(available, p => {
    const c = label(p.category), sub = String(p.collection || "").trim();
    return sub ? `${c}: ${label(sub)}` : c;
  }).map(([name, list]) => {
    const s = priceStats(list);
    return s ? `<tr><td>${esc(name)}</td><td>${s.count}</td><td>${money(s.low)}</td><td>${money(s.median)}</td><td>${money(s.high)}</td></tr>` : "";
  }).join("");

  const sections = groupBy(products, p => label(p.category)).map(([name, list]) => `
<h2>${esc(name)}</h2>
<p>Available to order: ${list.filter(inStock).length} of ${list.length} listed below.</p>
${grid(list)}`).join("");

  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Karachi" });

  return layout({
    title: `Products and Prices | ${NAME}`,
    description: `Current products and prices at ${NAME}. ${summary}.`.slice(0, 160),
    path: "/catalog",
    schema: [
      { "@context": "https://schema.org", "@type": "CollectionPage", name: `Products and prices at ${NAME}`, url: `${SITE}/catalog`,
        isPartOf: { "@type": "WebSite", name: NAME, url: SITE },
        mainEntity: { "@type": "ItemList", numberOfItems: products.length,
          itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE}/p/${p.id}` })) } },
      { "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }
    ],
    body: `
<h1>Products and prices at ${NAME}</h1>
<p>Available now: ${items(available.length)}. ${esc(summary)}.</p>
<h2>Price range by collection</h2>
<p>The table shows the lowest, middle and highest price of the items in our own catalogue on ${today}.</p>
<div style="overflow-x:auto"><table><tr><th>Group</th><th>Items</th><th>Lowest</th><th>Middle</th><th>Highest</th></tr>${rows}</table></div>
${sections}
${faqHtml()}`
  });
}

function collectionPage(c, products) {
  const list = products.filter(c.has);
  const s = priceStats(list);
  const path = `/collection/${c.slug}`;
  const range = s ? `${items(s.count)}, ${money(s.low)} to ${money(s.high)}.` : "";
  return layout({
    title: `${c.title} | ${NAME}`,
    description: `${c.intro} ${range} Cash on Delivery, nationwide delivery.`.slice(0, 160),
    path,
    image: list.length ? images(list[0])[0] : undefined,
    schema: [
      { "@context": "https://schema.org", "@type": "CollectionPage", name: c.title, url: SITE + path,
        mainEntity: { "@type": "ItemList", numberOfItems: list.length,
          itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE}/p/${p.id}` })) } },
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: c.name, item: SITE + path } ] }
    ],
    body: `
<h1>${esc(c.title)}</h1>
<p>${esc(c.intro)} ${range} Delivery is Rs. 99 anywhere in Pakistan, and free with online payment (Easypaisa). You can also pay by Cash on Delivery.</p>
${grid(list)}
${faqHtml()}`
  });
}

function productPage(p, reviews) {
  const list = images(p);
  const name = String(p.name || "Product").trim();

  const url = `${SITE}/p/${p.id}`;
  const stock = stockOf(p) || "Please ask on WhatsApp";
  const description = String(p.description || "").trim();
  const price = salePrice(p);
  const section = COLLECTIONS.find(c => c.slug !== "festive" && c.slug !== "winter" && c.has(p)) || COLLECTIONS.find(c => c.has(p));

  const product = { "@context": "https://schema.org", "@type": "Product", name, url, sku: String(p.id), image: list };
  if (description) product.description = description;

  if (p.category) product.category = label(p.category);
  if (price > 0) {
    product.offers = { "@type": "Offer", url, priceCurrency: "PKR", price, seller: { "@type": "OnlineStore", name: NAME, url: SITE } };
    const state = { "available": "InStock", "limited stock": "LimitedAvailability", "out of stock": "OutOfStock" }[stockOf(p).toLowerCase()];
    if (state) product.offers.availability = "https://schema.org/" + state;
    product.offers.shippingDetails = { "@type": "OfferShippingDetails",
      shippingRate: { "@type": "MonetaryAmount", value: 99, currency: "PKR" },
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "PK" } };
    product.offers.hasMerchantReturnPolicy = { "@type": "MerchantReturnPolicy", applicableCountry: "PK",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow", merchantReturnDays: 7 };
  }
  // Ratings are added only when real reviews exist and are shown on this page
  const rated = reviews.filter(r => Number(r.rating) >= 1 && Number(r.rating) <= 5);
  if (rated.length) {
    product.aggregateRating = { "@type": "AggregateRating", reviewCount: rated.length,
      ratingValue: Number((rated.reduce((sum, r) => sum + Number(r.rating), 0) / rated.length).toFixed(1)) };
    product.review = rated.map(r => ({ "@type": "Review", author: { "@type": "Person", name: r.user_name || "Customer" },
      reviewRating: { "@type": "Rating", ratingValue: Number(r.rating) }, reviewBody: r.comment || "" }));
  }

  return layout({
    title: `${name} - Price in Pakistan | ${NAME}`,
    description: `${name}: ${money(price)} at ${NAME}. ${description.replace(/\s+/g, " ")}`.slice(0, 160),
    path: `/p/${p.id}`,
    image: list[0],
    schema: [product, { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
      { "@type": "ListItem", position: 2, name: section ? section.name : "Products", item: section ? `${SITE}/collection/${section.slug}` : SITE + "/catalog" },
      { "@type": "ListItem", position: 3, name, item: url } ] }],
    body: `
<h1>${esc(name)}</h1>

<div class="photos">${list.map((src, i) => `<img src="${esc(src)}" alt="${esc(name)}, photo ${i + 1}"${i ? ' loading="lazy"' : ""}>`).join("")}</div>
<h2>Price and availability</h2>
<p>It costs ${money(price)} plus Rs. 99 delivery (free with online payment). Stock status: ${esc(stock)}.</p>
<a class="btn" href="/product.html?id=${esc(p.id)}">Choose options and order</a>
${description ? `<h2>Product details</h2><p class="text">${esc(description)}</p>` : ""}
${section ? `<p><a href="/collection/${section.slug}">See more: ${esc(section.name)}</a></p>` : ""}
<h2>Customer reviews</h2>
${rated.length ? rated.map(r => `<h3>${esc(r.user_name || "Customer")}: ${Number(r.rating)} out of 5</h3><p>${esc(r.comment)}</p>`).join("")
  : `<p>There are no reviews for this item yet. You can write the first one on the order page.</p>`}
${faqHtml()}`
  });
}

module.exports = async (req, res) => {
  const type = String(req.query.type || "catalog");
  const send = (status, contentType, body, cache) => {
    res.statusCode = status;
    res.setHeader("Content-Type", contentType + "; charset=utf-8");
    res.setHeader("Cache-Control", cache || "public, max-age=0, s-maxage=600, stale-while-revalidate=86400");
    res.end(body);
  };
  const notFound = () => send(404, "text/html", layout({ title: `Not found | ${NAME}`, description: "This page was not found.", path: "/catalog", schema: [],
    body: `<h1>Page not found</h1><p>This product was not found. <a href="/catalog">See all products and prices</a>.</p>` }), "no-store");

  try {
    if (type === "product") {
      const id = String(req.query.id || "");
      if (!/^\d{1,12}$/.test(id)) return notFound();
      const [rows, reviews] = await Promise.all([
        read(`products?select=*&id=eq.${id}&limit=1`),
        read(`reviews?select=*&product_id=eq.${id}&order=created_at.desc&limit=20`).catch(() => [])
      ]);
      if (!rows.length) return notFound();
      return send(200, "text/html", productPage(rows[0], reviews));
    }

    const products = await (await read("products?select=*&order=id.desc&limit=1000")).filter(listed);

    if (type === "sitemap") {
      const urls = [`${SITE}/`, `${SITE}/catalog`, ...COLLECTIONS.filter(c => products.some(c.has)).map(c => `${SITE}/collection/${c.slug}`), ...products.map(p => `${SITE}/p/${p.id}`)];
      return send(200, "application/xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${esc(u)}</loc></url>`).join("\n")}
</urlset>`);
    }

    if (type === "collection") {
      const c = COLLECTIONS.find(x => x.slug === String(req.query.id || ""));
      return c ? send(200, "text/html", collectionPage(c, products)) : notFound();
    }

    return send(200, "text/html", catalogPage(products));
  } catch (error) {
    console.error(error);
    res.setHeader("Retry-After", "300");
    return send(503, "text/plain", "The product list is not available right now. Please try again in a few minutes.", "no-store");
  }
};
