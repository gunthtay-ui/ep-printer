# EP Printer — web (EasyPost rates MVP)

## Prerequisites

- **Node.js 20 LTS** (or newer): [https://nodejs.org](https://nodejs.org)  
  Install the “LTS” version, then quit and reopen Terminal so `node` and `npm` work.

## Setup

1. Open a terminal and go to this folder:

   ```bash
   cd "/Users/taylorgunther/Desktop/EP Printer/web"
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create your local env file from the example:

   ```bash
   cp .env.example .env.local
   ```

4. Edit **`web/.env.local`** and set your **EasyPost test API key**:

   ```bash
   EASYPOST_API_KEY=EZAK...your_test_key...
   ```

   Use the key from [EasyPost API keys](https://www.easypost.com/account/api-keys) (test mode).

5. Start the dev server:

   ```bash
   npm run dev
   ```

6. In the browser, open **http://localhost:3000**

7. Enter **US domestic** ship-from and ship-to addresses, package size in **inches**, weight in **ounces** (16 oz = 1 lb), then click **Get rates**.

The app calls EasyPost on the **server** only (`/api/rates`) so your API key is not exposed to the browser.

## What you should see

- A **shipment ID** from EasyPost  
- A **table of rates** (carrier, service, price, etc.), sorted by price  

If you see **no rates**, enable the carriers you need in the [EasyPost dashboard](https://www.easypost.com/) and confirm addresses are valid US domestic.

## Stripe

Stripe is not used in this step. Add it when you are ready to collect payment.

**Never put API keys in this file.** Use **`.env.local`** only (see setup step 3–4). `README.md` is often committed to Git and shared.
