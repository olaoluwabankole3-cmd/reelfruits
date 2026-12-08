"""Build the prototype’s static retail, editorial, and customer service pages."""
from html import escape
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1] / "dist"
SITE = "https://reelfruit.com"
# Catalog snapshot verified against the retailer on 7 December 2026.
PRODUCTS = [
    ("gently-dried-mango","Gently dried mango","Dried fruit",1460,"mango","Soft mango strips with a bright, tropical tang."),
    ("gently-dried-pineapple","Gently dried pineapple","Dried fruit",3250,"pineapple","Tropical pineapple with a sweet-tart bite."),
    ("unsweetened-coconut-chips","Unsweetened coconut chips","Coconut",1215,"coconut","Coconut chips with an unsweetened finish."),
    ("fruit-and-nut-mix","Fruit and nut mix","Mixes",1735,"","Dried tropical fruit mixed with roasted cashews."),
    ("sweetened-coconut-flakes","Sweetened coconut flakes","Coconut",1199,"","Light coconut flakes sweetened with cane sugar."),
    ("honey-sesame-coconut-chips","Honey sesame coconut chips","Coconut",1307,"","Coconut chips with honey and sesame."),
    ("chocolate-coconut-chips","Chocolate coconut chips","Coconut",1247,"","A chocolate-flavoured take on ReelFruit’s coconut chips."),
    ("caramel-coconut-chips","Caramel coconut chips","Coconut",1247,"","Coconut chips with caramel flavour."),
    ("cocoburst-combo","Cocoburst combo","Combos",6000,"","A bundle for exploring ReelFruit’s coconut range."),
    ("wholesome-combo","Wholesome combo","Combos",5500,"","A ReelFruit assortment in a single bundle."),
    ("tropical-combo","Tropical combo","Combos",5500,"","A bundle of tropical snacks from the ReelFruit range."),
]

SMALL = ("50 g single pack", "100 g single pack", "24 × 50 g packs", "24 × 100 g packs", "1 kg")
LARGE = ("50 g single pack", "100 g single pack", "250 g single pack", "500 g single pack",
         "24 × 50 g packs", "24 × 100 g packs", "24 × 250 g packs", "24 × 500 g packs", "1 kg")
SIZES = {slug: LARGE for slug in ("gently-dried-mango", "fruit-and-nut-mix", "sweetened-coconut-flakes")}
SIZES.update({slug: SMALL for slug in ("unsweetened-coconut-chips", "honey-sesame-coconut-chips", "chocolate-coconut-chips", "caramel-coconut-chips")})
SIZES["gently-dried-pineapple"] = ("100 g single pack", "24 × 100 g packs", "1 kg")

POSTS = [
    ("the-science-behind-drying-fruits","The science behind drying fruits","How it’s made","drying","A look at what removing moisture does to fruit and how it changes the texture, taste, and storage of the finished snack."),
    ("creative-ways-to-incorporate-reelfruit-dried-fruit","Creative ways to use dried fruit","In the kitchen","ways","Try dried fruit in porridge, yoghurt or a homemade snack mix. Chop a few pieces to add texture to a breakfast bowl."),
    ("a-momentous-milestone","A milestone for ReelFruit","Company news","milestone","ReelFruit marked the opening of its dried-fruit processing facility on 15 February 2024. Read the company’s account of the milestone and what the new facility means for its work."),
    ("are-dried-fruits-your-go-to-guilt-free-treats","Are dried fruits your go-to snack?","In the kitchen","ways","Ideas for keeping a pack of dried fruit on hand and pairing it with snacks you already enjoy."),
    ("this-is-a-new-post","This is a new post!","Company news","news","An entry from the official blog archive. The original contains placeholder copy."),
]

NAV_LINKS = [("/shop/","Shop"),("/our-story/","Our story"),("/blog/","Journal"),("/contact-us/","Contact"),("/wishlist/","Saved"),("/cart/","Bag"),("/#builder","Wholesale")]
LOADER_HEAD = '<script src="/page-loader.js"></script><link rel="stylesheet" href="/page-loader.css">'
LOADER_MARKUP = '<div class="page-loader" hidden aria-hidden="true"><span class="page-loader-mark">e</span></div>'

WORDMARK = '<a class="wordmark" href="/" aria-label="ReelFruit home"><span>reel</span>fruit<span class="seed">.</span></a>'

def navigation(active=""):
    links = "".join(f'<a href="{url}"{" aria-current=\"page\"" if url==active else ""}>{name}</a>' for url,name in NAV_LINKS)
    return (
        f'<header class="nav store-nav">{WORDMARK}'
        '<button class="film-menu" type="button" aria-expanded="false" aria-controls="reel-navigation" hidden>'
        '<span class="film-menu-icon" aria-hidden="true"><i></i><i></i></span><span class="film-menu-label">Menu</span>'
        '</button>'
        f'<nav id="reel-navigation" aria-label="Main navigation">{links}</nav></header>'
    )

FOOTER = f'''<footer class="expanded-footer">
<div>{WORDMARK}<p>Independent redesign concept by Apex Sync</p></div>
<nav aria-label="Explore ReelFruit"><a href="/shop/">Shop the range</a><a href="/our-story/">Our story</a><a href="/blog/">Journal</a><a href="/#builder">Wholesale</a></nav>
<nav aria-label="Help and policies"><a href="/contact-us/">Contact</a><a href="/faq/">FAQs</a><a href="/food-policy-statement/">Food policy</a><a href="/privacy/">Privacy</a><a href="/my-account/">Account</a></nav>
<nav aria-label="ReelFruit updates"><a href="/newsletter/">Newsletter</a><a href="https://www.instagram.com/reelfruit/">Instagram</a><a href="https://www.linkedin.com/company/reelfruit/">LinkedIn</a><a href="{SITE}/">Official ReelFruit site</a></nav></footer>'''

def heading(title, text="", eyebrow=""):
    return '<section class="store-heading">' + (f'<p class="eyebrow">{eyebrow}</p>' if eyebrow else "") + f'<h1>{title}</h1>' + (f'<p>{text}</p>' if text else "") + '</section>'

def page(path, title, content, active=""):
    directory = ROOT / path.strip("/")
    directory.mkdir(parents=True, exist_ok=True)
    template = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#fff9e9"><title>{escape(title)} · ReelFruit</title>
{LOADER_HEAD}
<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/store.css">
<script src="/mobile-nav.js" defer></script><script src="/catalog-data.js" defer></script><script src="/store.js" defer></script>
</head><body>{LOADER_MARKUP}{navigation(active)}
<main id="content" class="store-body">{content}</main>{FOOTER}</body></html>
'''
    (directory / "index.html").write_text(template)

def image_path(slug, key):
    return f"/assets/{key}.webp" if key else f"/assets/shop/{slug}.webp"

def product_image(slug, key, detail=False, name=""):
    source = image_path(slug, key)
    large = source.removesuffix(".webp") + "-large.webp"
    small_width, large_width, height = (472, 944, 728) if key else (512, 1120, 512)
    if detail:
        sizes = "(max-width: 620px) 66vw, 28vw" if key else "(max-width: 620px) 90vw, 41vw"
    else:
        sizes = "(max-width: 620px) 24vw, 16vw" if key else "(max-width: 620px) 44vw, 27vw"
    timing = 'fetchpriority="high"' if detail else 'loading="lazy"'
    return (f'<img src="{source}" srcset="{source} {small_width}w, {large} {large_width}w" sizes="{sizes}" '
            f'alt="{escape(name)}" width="{small_width}" height="{height}" {timing} decoding="async">')

def product_card(p):
    slug, name, category, price, key, description = p
    return f'''<article class="store-product" data-product="{slug}" data-type="{category}" data-price="{price}">
<a class="store-pack {'cutout' if key else ''}" href="/product/{slug}/" tabindex="-1" aria-hidden="true">{product_image(slug, key)}</a>
<div class="store-product-info"><p class="eyebrow">{category}</p><h2><a href="/product/{slug}/">{name}</a></h2><p>₦{price:,}</p></div>
</article>'''

cards = "".join(map(product_card, PRODUCTS))
def write_shop(path, title):
    page(path,title,heading(title,"Browse dried fruit, coconut snacks, mixes, and bundles. Check ReelFruit’s store for current prices, pack sizes, and availability.")+f'''
<section class="store-shell catalog" aria-label="Product catalog">
<form class="catalog-controls" action="/shop/" method="get">
<label>Search products<input name="q" placeholder="Mango, coconut, combo…"></label>
<label>Category<select name="type"><option value="">All products</option><option>Dried fruit</option><option>Coconut</option><option>Mixes</option><option>Combos</option></select></label>
<label>Sort<select name="sort"><option value="">Featured</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option><option value="az">Name, A–Z</option></select></label>
<button class="button primary" type="submit">Apply</button>
</form><p id="catalog-status" role="status">11 products</p><div class="store-grid" id="store-grid">{cards}</div>
</section>''',"/shop/")

write_shop("/shop/","Shop the range")
write_shop("/product-category/always-delight/","Always Delightful")

for slug,name,group,price,key,description in PRODUCTS:
    related = "".join(product_card(p) for p in ([p for p in PRODUCTS if p[0]!=slug and p[2]==group] + [p for p in PRODUCTS if p[2]!=group])[:3])
    trade = '<a href="/#builder">Add to a wholesale assortment</a>' if key else '<a href="/contact-us/">Ask about wholesale</a>'
    sizes = SIZES.get(slug)
    size_control = (
        '<label class="store-size">Pack size for demo bag<select id="pack-size">' +
        "".join(f'<option>{size}</option>' for size in sizes) + '</select></label>'
        if sizes else '<p class="note">Listed as sold out when checked. See ReelFruit for current availability.</p>'
    )
    add_button = f'<button class="button outline" data-add="{slug}" type="button">Add to demo bag</button>' if sizes else ""
    page(f"/product/{slug}/",name,f'''
<section class="store-shell product-detail">
<div class="store-pack {"cutout" if key else ""}">{product_image(slug, key, detail=True, name=name + " packaging")}</div>
<div><p><a href="/shop/">Shop</a> / {group}</p><h1>{name}</h1><p>{description}</p>
<p class="listed-price">₦{price:,}</p><p class="note">Reference price from ReelFruit’s shop. Confirm the current price, pack size, stock and ingredient label on the official product page.</p>
{size_control}
<div class="store-actions"><a class="button primary" href="{SITE}/product/{slug}/">Shop on ReelFruit</a>{add_button}<button class="button outline" data-save="{slug}" aria-pressed="false" type="button">Save</button></div>
<p>{trade}</p><p role="status" id="store-status"></p></div>
</section>
<section class="store-shell related"><h2>Explore more snacks</h2><div class="store-grid">{related}</div></section>''',"/shop/")

post_cards = "".join(f'''<article class="journal-card"><img src="/assets/shop/{art}.webp" alt="" loading="lazy"><div><p class="eyebrow">{tag}</p><h2><a href="/{slug}/">{title}</a></h2><p>{summary}</p></div></article>''' for slug,title,tag,art,summary in POSTS)
blog = heading("The ReelFruit journal","Recipes, ideas and stories from the people behind the packs.") + f'<section class="store-shell journal-grid" aria-label="Articles">{post_cards}</section>'
page("/blog/","Journal",blog,"/blog/")
page("/category/insight/","Insights",blog,"/blog/")
for slug,title,tag,art,summary in POSTS:
    extra = {"the-science-behind-drying-fruits":"When water is removed, slices get smaller and their flavour becomes more concentrated. Different fruits dry to different textures. A mango strip stays pliable, while thin coconut shavings can crisp.",
    "creative-ways-to-incorporate-reelfruit-dried-fruit":"For a quick topping, chop dried mango and toast some oats, then scatter both over plain yoghurt. For a snack jar, pair pineapple and coconut pieces with roasted nuts.",
    "are-dried-fruits-your-go-to-guilt-free-treats":"Pack a small portion alongside crackers, nuts or fresh fruit. Check the label if you are looking for a particular ingredient or need to avoid an allergen."}.get(slug,"")
    page(f"/{slug}/",title,heading(title,summary,tag) + f'<article class="store-shell article-body"><img src="/assets/shop/{art}.webp" alt="">{f"<p>{extra}</p>" if extra else ""}<div class="store-actions"><a class="button primary" href="{SITE}/{slug}/">Read the official post</a><a class="button outline" href="/blog/">Back to the journal</a></div></article>',"/blog/")

page("/our-story/","Our story",heading("From Nigeria to the world","ReelFruit turns West African mango, pineapple and coconut into dried snacks.","Our story") + '''
<section class="store-shell story-detail"><div><h2>Affiong Williams</h2><p>Affiong Williams founded ReelFruit to create opportunities in underserved communities. The company connects Nigerian fruit production with customers at home and abroad.</p><h2>Women at the heart of the work</h2><p>ReelFruit’s story puts women’s participation and opportunities for local communities at the centre of its business.</p><div class="store-actions"><a class="button primary" href="/shop/">Explore the range</a><a class="button outline" href="https://reelfruit.com/our-story/">Read ReelFruit’s story</a></div></div><img src="/assets/shop/story.webp" alt="Mango and pineapple on display"></section>''',"/our-story/")
page("/contact-us/","Contact",heading("Get in touch","Find the right team for orders, wholesale, and general enquiries.") + '''
<section class="store-shell"><div class="info-grid">
<article><h2>Customer care</h2><p>Questions about an order or a product?</p><a href="mailto:customercare@reelfruit.com">customercare@reelfruit.com</a><p><a href="tel:+2349139389522">0913 938 9522</a> · Monday–Friday, 9 am–4 pm</p></article>
<article><h2>Wholesale and sales</h2><p>Stock ReelFruit or discuss distribution.</p><a href="mailto:sales@reelfruit.com">sales@reelfruit.com</a><p><a href="/#builder">Build a sample assortment</a></p></article>
<article><h2>General enquiries</h2><p>For partnerships and other enquiries.</p><a href="mailto:hello@reelfruit.com">hello@reelfruit.com</a><p><a href="https://reelfruit.com/contact-us/">Open the official contact form</a></p></article>
</div><h2 class="store-subtitle">Office locations</h2><div class="info-grid">
<article><h3>Lagos head office</h3><p>387 Borno Way, Alagomeji, Yaba</p></article>
<article><h3>Abuja</h3><p>Suite A4, HCR Plaza, opposite Police Pension Board</p></article>
<article><h3>Port Harcourt</h3><p>No. 7 Trans-Woji Road</p></article>
</div></section>''',"/contact-us/")

simple = [
    ("/privacy/","Privacy policy","This prototype stores your saved snacks and demo bag in this browser. Read ReelFruit’s policy for how its official store handles information.",[("Read ReelFruit’s privacy policy",SITE+"/1033-2/")]),
    ("/1033-2/","Privacy policy","The current policy is published by ReelFruit.",[("Read ReelFruit’s privacy policy",SITE+"/1033-2/")]),
    ("/food-policy-statement/","Food safety and quality","Read ReelFruit’s statement on producing safe, authentic dried fruit products and maintaining its food safety and quality management system.",[("Read the official food policy",SITE+"/food-policy-statement/")]),
    ("/my-account/","Your ReelFruit account","Sign in on ReelFruit’s store to view orders or update your account.",[("Sign in on ReelFruit",SITE+"/my-account/"),("Create an account",SITE+"/my-account/?action=register"),("Reset password",SITE+"/my-account/lost-password/")]),
    ("/my-account/lost-password/","Reset your password","ReelFruit manages password resets on its official store.",[("Reset your password on ReelFruit",SITE+"/my-account/lost-password/")]),
    ("/newsletter/","ReelFruit updates","Join ReelFruit’s newsletter through the form in the footer of its official site.",[("Visit the newsletter sign-up",SITE+"/blog/")]),
    ("/checkout/","Checkout","Check out on ReelFruit’s official store. Items added to the demo bag stay in this browser. Choose the packs and quantities again on ReelFruit to make a purchase.",[("Open the official shop",SITE+"/shop/"),("Return to demo bag","/cart/")]),
]
for path,title,desc,links in simple:
    buttons = "".join(f'<a class="button {"primary" if i==0 else "outline"}" href="{url}">{name}</a>' for i,(name,url) in enumerate(links))
    page(path,title,heading(title,desc) + f'<section class="store-shell"><div class="store-actions">{buttons}</div></section>')

page("/faq/","Questions about ReelFruit",heading("Questions about ReelFruit","Find the right information before you order.")+'''
<section class="store-shell article-body">
<details open><summary>Where can I see pack sizes and ingredients?</summary><p>Open the product on the official shop and check its current details and packaging.</p></details>
<details><summary>How do I ask about becoming a stockist?</summary><p>Contact ReelFruit’s sales team with your business and location. You can also try the <a href="/#builder">demo assortment builder</a> first.</p></details>
<details><summary>Who can help with a purchase or return?</summary><p>Contact <a href="mailto:customercare@reelfruit.com">customer care</a> with your order details and ask for the policy that applies to your purchase.</p></details>
<a href="https://old.reelfruit.com/faq">Read the original ReelFruit FAQ</a></section>''')
for path,title,mode,copy in [
    ("/wishlist/","Saved snacks","saved","Keep a shortlist of snacks to find again. Selections are stored in this browser."),
    ("/cart/","Your demo bag","bag","Review the packs you added. Check current pack sizes and availability with ReelFruit before ordering."),
]:
    page(path,title,heading(title,copy)+f'''
<section class="store-shell"><div id="saved-items" data-mode="{mode}"></div><p role="status" id="store-status"></p>
<div class="store-actions"><a class="button outline" href="/shop/">Browse the shop</a>{"<a class='button primary' href='/checkout/'>Continue to checkout</a>" if mode=="bag" else ""}</div></section>''',path)

data = {slug:{"name":name,"price":price,"image":image_path(slug,key)} for slug,name,group,price,key,description in PRODUCTS}
(ROOT/"catalog-data.js").write_text("const reelFruitCatalog = "+json.dumps(data,ensure_ascii=False)+";\n")
home = ROOT/"index.html"
html=home.read_text()
if 'src="/page-loader.js"' not in html:
    html=html.replace('<link rel="stylesheet" href="styles.css">', LOADER_HEAD + '\n<link rel="stylesheet" href="styles.css">', 1)
if 'class="page-loader"' not in html:
    html=html.replace('<body id="top">', '<body id="top">\n' + LOADER_MARKUP, 1)
if 'href="store.css"' not in html:
    html=html.replace('<link rel="stylesheet" href="styles.css">','<link rel="stylesheet" href="styles.css">\n<link rel="stylesheet" href="store.css">')
if 'src="/mobile-nav.js"' not in html:
    html=html.replace('</head>','<script src="/mobile-nav.js" defer></script>\n</head>',1)
html=re.sub(r'<header class="nav(?: store-nav)?">.*?</header>',lambda m:navigation("/"),html,count=1,flags=re.S)
html=re.sub(r'<footer(?: class="expanded-footer")?>.*?</footer>',lambda m:FOOTER,html,count=1,flags=re.S)
home_collection = (
    '<section id="home-collection" class="home-collection" aria-labelledby="home-collection-title">'
    '<div class="store-shell"><div class="home-collection-head"><h2 id="home-collection-title">Explore the range.</h2>'
    '<a class="button outline" href="/shop/">Browse all products</a></div>'
    '<div class="store-grid">' + "".join(product_card(PRODUCTS[i]) for i in (3,4,9)) +
    '</div></div></section>'
)
html = re.sub(r'<section id="home-collection".*?</section>', '', html, count=1, flags=re.S)
html = html.replace('</main>',home_collection + '\n</main>',1)
home.write_text(html)
