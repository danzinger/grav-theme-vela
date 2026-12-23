---
title: 'Your shop on one page'
menu: 'Your shop'
header_text: 'Fill in what you have. Leave out what you do not need.'
---

1. In the admin panel choose **Pages**, then **Add**, and pick the page type **Shop window**.
2. Write the name of your shop as the title. It becomes a constellation, and nobody else has the same one.
3. Go through the parts and fill in what you have.
4. Under **Configuration, System, Home page** choose your new page. Done.

If you installed the demo content, you can also start from one of the shops: open it, replace the texts and photos, and choose it as your home page.

## The parts

| Part | What you fill in |
| :-- | :-- |
| First screen | One sentence, your best photo, your colours |
| Products | Name, price, text and photo. Without a photo, the product gets a constellation too |
| Price list | Lines with a name and a price, in groups |
| Timeline | A trip, a timetable, or how you work. The stars connect while your visitors scroll |
| Pictures | As many as you like, in any format |
| Opening hours | Vela shows whether you are open right now |
| Contact | Phone, WhatsApp, address, email, Instagram |

## Orders on WhatsApp

Write down your WhatsApp number with the country code under **Contact**. Every product then has a button that opens a message to you: *Hello, I would like: Mango (৳120)*. You need no shop system and pay no fees.

## On the phone

Most people will find you on a phone. That is why **Call**, **WhatsApp** and **Directions** are always at the bottom of the screen there.

## Without the admin panel

The page is a text file called `shop.md`:

```yaml
title: Rosh
header_image: mangoes.jpg
header_text: Mangoes from our own trees, pressed while you wait.
palette: sun
products:
  order: true
  items:
    - name: Mango
      price: ৳120
      image: mango.jpg
hours:
  timezone: Asia/Dhaka
  items:
    - { from: 6, to: 4, open: '10:00', close: '22:00' }
contact:
  phone: '+880 1700 000000'
  whatsapp: '+880 1700 000000'
  address: Shaheb Bazar, Rajshahi
```

The days are numbers: 1 is Monday, 7 is Sunday. For the other parts, look into the folders of the demo.
