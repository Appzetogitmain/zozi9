// Starting points for the admin, also shown on the customer pages until the admin saves their own text.
// They are generic drafts, not legal advice:
// the business should have the final text reviewed by a lawyer.
// {appName}, {companyName}, {supportEmail}, {supportPhone} and {address} are filled from General Settings.

const PRIVACY = `<p>This Privacy Policy explains how {companyName} ("we", "us") collects, uses and protects your personal data when you use {appName} as a customer, seller partner or delivery partner. By using {appName} you agree to this policy.</p>

<h2>1. Information we collect</h2>
<ul>
<li><strong>Account details:</strong> your name, mobile number and email address.</li>
<li><strong>Addresses and location:</strong> delivery addresses you save and your device location (only with your permission) to show nearby shops and deliver orders.</li>
<li><strong>Orders and payments:</strong> items you order, order history, refunds and wallet activity. Card and UPI payments are handled by our payment partners; we do not store your full card details.</li>
<li><strong>Device and usage data:</strong> device type, app version, IP address and how you use the app, to keep it secure and improve it.</li>
<li><strong>Seller partners:</strong> shop details, business documents (such as GST or FSSAI), bank account details for payouts and shop location.</li>
<li><strong>Delivery partners:</strong> identity and vehicle documents, bank details, and live location while you are on duty.</li>
</ul>

<h2>2. How we use your information</h2>
<ul>
<li>To create your account and verify your mobile number.</li>
<li>To process, deliver and support your orders, refunds and returns.</li>
<li>To send order updates, OTPs and service messages.</li>
<li>To run offers, rewards and referral programmes you take part in.</li>
<li>To prevent fraud and misuse, and to meet legal and tax requirements.</li>
</ul>

<h2>3. Who we share it with</h2>
<p>We share only what is needed to provide the service:</p>
<ul>
<li><strong>Sellers and delivery partners</strong> receive your name, phone number and delivery address to fulfil your order.</li>
<li><strong>Service providers</strong> such as payment gateways, SMS and notification services, maps and cloud hosting, under confidentiality obligations.</li>
<li><strong>Authorities</strong> when required by law or to protect the rights and safety of our users.</li>
</ul>
<p>We do not sell your personal data.</p>

<h2>4. Data retention</h2>
<p>We keep your data while your account is active and afterwards only as long as needed for legal, tax and dispute-resolution purposes.</p>

<h2>5. Security</h2>
<p>We use reasonable technical and organisational measures, such as encryption in transit and access controls, to protect your data. No system is completely secure, so please keep your OTP and device safe.</p>

<h2>6. Your rights</h2>
<p>Under the Digital Personal Data Protection Act, 2023 and other applicable Indian law, you can ask to access, correct or delete your personal data, and withdraw consent you have given. To do so, contact us at {supportEmail}. Deleting your account may not remove data we must keep by law.</p>

<h2>7. Children</h2>
<p>{appName} is not meant for children under 18. We do not knowingly collect data from children.</p>

<h2>8. Changes to this policy</h2>
<p>We may update this policy from time to time. The "Last updated" date at the top shows the latest version. Continued use of {appName} means you accept the updated policy.</p>

<h2>9. Contact and grievance officer</h2>
<p>For questions or complaints about your data, contact us:</p>
<ul>
<li>Email: {supportEmail}</li>
<li>Phone: {supportPhone}</li>
<li>Address: {address}</li>
</ul>`;

const TERMS = `<p>These Terms & Conditions govern your use of {appName}, operated by {companyName}. By creating an account or placing an order you agree to these terms.</p>

<h2>1. Eligibility and account</h2>
<ul>
<li>You must be at least 18 years old and able to enter a binding contract.</li>
<li>You are responsible for your account and for keeping your OTP private.</li>
<li>Information you give us must be accurate and up to date.</li>
</ul>

<h2>2. Orders and pricing</h2>
<ul>
<li>Products are sold by independent sellers on {appName}. Prices, offers and availability can change without notice.</li>
<li>An order is confirmed only when you receive an order confirmation. We or the seller may cancel an order if an item is unavailable, a shop is closed, or the order looks fraudulent; any amount paid is refunded.</li>
<li>Delivery, handling and platform fees are shown at checkout before you pay.</li>
</ul>

<h2>3. Payments</h2>
<p>You can pay online, by cash on delivery where available, or with your {appName} wallet balance. Online payments are processed by secure third-party payment gateways.</p>

<h2>4. Delivery</h2>
<p>Delivery times shown are estimates. Please make sure someone is available at the delivery address. Orders may need an OTP to be handed over.</p>

<h2>5. Cancellations, returns and refunds</h2>
<ul>
<li>You can cancel an order before it is picked up for delivery.</li>
<li>Eligible items can be returned within the return window shown in the app if they are damaged, wrong or expired.</li>
<li>Approved refunds are credited to the original payment method or your wallet.</li>
</ul>

<h2>6. Wallet, rewards and referrals</h2>
<p>Wallet balance, coupons, Spin & Win rewards and Refer & Earn rewards have no cash value, cannot be transferred, and follow the rules and expiry dates shown in the app. We may withdraw rewards obtained through misuse or fake accounts.</p>

<h2>7. Prohibited use</h2>
<p>You must not misuse {appName}, for example by creating fake accounts, abusing offers, harming our systems, or harassing sellers or delivery partners.</p>

<h2>8. Limitation of liability</h2>
<p>Sellers are responsible for the quality of the products they sell. To the extent allowed by law, our liability for any order is limited to the amount you paid for that order.</p>

<h2>9. Governing law</h2>
<p>These terms are governed by the laws of India, and courts at our registered office location have jurisdiction.</p>

<h2>10. Contact</h2>
<p>Questions about these terms? Email {supportEmail} or call {supportPhone}.</p>`;

const SHIPPING = `<p>This Shipping & Delivery Policy explains how orders placed on {appName}, operated by {companyName}, are delivered.</p>

<h2>1. Where we deliver</h2>
<p>We deliver only to addresses within the service area of the shops listed on {appName}. The app checks your delivery address before you place an order and shows only the shops that can deliver to it.</p>

<h2>2. Delivery time</h2>
<ul>
<li>Orders are prepared by the seller and delivered by our delivery partners, usually on the same day.</li>
<li>The estimated delivery time is shown in the app before you pay and on the order page after you order.</li>
<li>Delivery times are estimates. Weather, traffic, high demand or shop closures can cause delays. We will keep you updated in the app if your order is delayed.</li>
</ul>

<h2>3. Delivery charges</h2>
<p>Delivery, handling and platform fees, if any, are shown at checkout before you pay. Some orders or offers may qualify for free delivery.</p>

<h2>4. Order tracking</h2>
<p>You can track your order status, and your delivery partner's location once the order is picked up, from the Orders section of the app.</p>

<h2>5. Receiving your order</h2>
<ul>
<li>Please make sure someone is available at the delivery address and reachable on the phone number you provided.</li>
<li>Some orders need an OTP to be handed over. Share it only with the delivery partner at the time of delivery.</li>
<li>Please check your items when you receive them. If something is damaged, wrong, missing or expired, report it in the app as described in our Cancellation & Refund Policy.</li>
</ul>

<h2>6. Failed deliveries</h2>
<p>If we cannot deliver because the address is wrong or incomplete, or nobody is available to receive the order, the order may be cancelled. Refunds in that case follow our Cancellation & Refund Policy.</p>

<h2>7. International shipping</h2>
<p>We do not ship outside India.</p>

<h2>8. Contact</h2>
<p>For any delivery question, contact us at {supportEmail} or {supportPhone}.</p>`;

const REFUND = `<p>This Cancellation & Refund Policy explains when you can cancel an order placed on {appName}, operated by {companyName}, and how refunds are made.</p>

<h2>1. Cancelling an order</h2>
<ul>
<li>You can cancel an order from the order page in the app until the seller accepts it.</li>
<li>Once the seller has accepted the order and started preparing it, it can no longer be cancelled by you.</li>
<li>We or the seller may cancel an order if an item is out of stock, the shop is closed, the address is outside the delivery area, or the order looks fraudulent.</li>
</ul>

<h2>2. Returns</h2>
<ul>
<li>If an item you receive is damaged, wrong, missing or expired, you can request a return from the order page within the return window shown in the app after delivery.</li>
<li>Please add photos and a short description so we can check the request.</li>
<li>Returned items are picked up and checked. Items that are used, opened (unless defective) or not in their original condition may not be accepted.</li>
<li>Some items, such as perishable goods, may not be returnable unless they were damaged, wrong or expired when delivered.</li>
</ul>

<h2>3. Refunds</h2>
<ul>
<li><strong>Cancelled orders:</strong> if you paid online and the order is cancelled by you, the seller or us, the full amount paid is refunded. Any {appName} wallet balance used on the order is returned to your wallet.</li>
<li><strong>Approved returns:</strong> the refund for the returned items is credited to your {appName} wallet once the return passes the quality check.</li>
<li><strong>Cash on delivery:</strong> refunds for cash on delivery orders are credited to your {appName} wallet.</li>
</ul>

<h2>4. Refund timelines</h2>
<ul>
<li>Refunds to your {appName} wallet are credited as soon as the cancellation or return is approved.</li>
<li>Refunds to your original payment method (card, UPI, net banking) are usually credited within 5 to 7 working days, depending on your bank or payment provider.</li>
</ul>

<h2>5. Contact</h2>
<p>If you have not received a refund or have a question about a cancellation, contact us at {supportEmail} or {supportPhone} with your order ID.</p>`;

export const LEGAL_TEMPLATES = { PRIVACY, TERMS, SHIPPING, REFUND };
