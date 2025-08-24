/** @format */

const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config");
const NewAgentModel = require("./models/NewAgentModel");
const Proposal = require("./models/ProposalModel");
const BankDetails = require("./models/BankDetailsModel");
const nodemailer = require("nodemailer");
const multer = require("multer");
const cloudinary = require("./models/cloudinary");
const fs = require("fs");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const ApplicationModel = require("./models/ApplicationModel");
const Customer = require("./models/CoustmerModel");
dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

const upload = multer({ dest: "uploads/" });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/* ---------------- Multer Storage for Cloudinary ---------------- */
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "bank_qr_codes", // Cloudinary folder name
    allowed_formats: ["jpg", "png", "jpeg"],
  },
});

const appStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "franchise_applications", // new folder in Cloudinary
    resource_type: "auto", // supports pdf, image etc.
    allowed_formats: ["jpg", "jpeg", "png", "pdf"],
  },
});
const applicationUpload = multer({ storage: appStorage });

app.get("/", async (req, res) => {
  res.send("This is check");
});

app.post("/agents", async (req, res) => {
  try {
    const { name, phone, agentId, email, password } = req.body;

    const newAgent = new NewAgentModel({
      name,
      phone,
      agentId,
      email,
      password,
    });

    await newAgent.save();

    res.status(201).json({
      message: "Agent created successfully ✅",
      agent: newAgent,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error saving agent ❌",
      error: error.message,
    });
  }
});

app.get("/agents", async (req, res) => {
  try {
    const agents = await NewAgentModel.find();
    res.status(200).json(agents);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching agents ❌",
      error: error.message,
    });
  }
});

app.post("/Agentlogin", async (req, res) => {
  try {
    const { email, password, userType } = req.body;

    if (userType === "agent") {
      const agent = await NewAgentModel.findOne({ email, password });

      if (!agent) {
        return res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });
      }

      return res.status(200).json({
        success: true,
        message: "Agent login successful ✅",
        userId: agent.email,
        agentId: agent.agentId,
      });
    }

    return res
      .status(400)
      .json({ success: false, message: "Unknown user type" });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

const transporter = nodemailer.createTransport({
  host: "cp-in-19.webhostbox.net",
  port: 465,
  secure: true, // SSL/TLS at start
  auth: {
    user: "hello@valmodeliver.in",
    pass: "Tpanikum@8849",
  },
});

app.post("/proposals", async (req, res) => {
  console.log(req.body);
  try {
    const newProposal = new Proposal(req.body);
    const savedProposal = await newProposal.save();
    const mailOptions = {
      from: "hello@valmodeliver.in",
      to: req.body.email, // frontend से आया email
      subject: "Thank you for your proposal!",
      text: `🌟🚀 Exciting Franchise Opportunity with Valmo Logistics! 🚀🌟

👋 ${req.body.name},

💥 Greetings from Valmo Logistics! 🚛📦
As India’s leading logistics partner, we pride ourselves on delivering reliable, fast, and cost-effective shipping solutions—ensuring smooth and efficient deliveries at the lowest cost.

🔥 Great News! Your preferred location and PIN code are available for a Valmo Franchise Partnership—an incredible chance to join one of India’s fastest-growing logistics companies!

✨ Why Partner with Valmo?
✅ 🚀 9+ lakh orders shipped daily
✅ 👥 30,000+ delivery executives
✅ 🤝 3,000+ partners
✅ 🌐 6,000+ PIN codes served


📍 Preferred Location & PIN Code Availability 1 :
🔹 PIN Code:  110057
🔹 Location:  Vasant Vihar-1,Vasant Vihar-2


🔥 Franchise Opportunities & Earnings 💰

💼 1. Basic Model
💸 Total Investment: ₹1,08,700
🔹 ₹18,600 ➡ Registration charge for PIN code booking
🔹 ₹90,100 ➡ Agreement fee (fully refundable within 90 days)

📦 Earnings:
💰 ₹30 per shipment (300 products/day commitment)
❌ ₹7 per parcel if cancelled at your warehouse or office
🚪 ₹15 per parcel if a customer cancels on the doorstep

🚚 2. FOCO Model (Full Company Ownership)
💸 Total Investment: ₹3,08,700
🔹 ₹18,600 ➡ Registration charge for PIN code booking
🔹 ₹90,100 ➡ Agreement fee (fully refundable within 90 days)
🔹 ₹2,00,000 ➡ Security deposit (refundable when you exit the franchise)

📦 Earnings:
💰 ₹30 per shipment (300 products/day commitment)
❌ ₹7 per parcel if cancelled at your warehouse or office
🚪 ₹15 per parcel if a customer cancels on the doorstep

⭐ Additional Benefits in FOCO Model:
👩‍💼 3 employees provided by Valmo (salaries covered by the company, approx. ₹15,000/month per employee)
🏢 50% rent & electricity bill covered by the company
💻 Office setup with company-designed interiors
🖥 All necessary equipment provided (barcode machine + 3 laptops with accessories)

📑 Required Documents:
🪪 Aadhar Card / Voter ID
🛡 PAN Card
🏦 Bank Account Details
📸 Location Images
🖼 Passport-size Photograph

📌 How to Proceed:
✅ The application form is available online—upload all required documents directly through the form.
✨ 👉 https://valmodelivery.com/registrationform.html?user=1234 👈 ✨

📲 For More Details, Contact Us:
📞 9654230611  
📧support@valmodeliver.in
🌐 https://valmo deliver. In

📍 Office Address:
🏢 3rd Floor, Wing-E, Helios Business Park, Kadubeesanahalli Village, Varthur Hobli, Outer Ring Road, Bellandur, Bangalore South, Karnataka, India, 560103

🚀 We look forward to a successful partnership with you and are excited to grow together!

✨ Best Regards,
🤝 ${req.body.name}
💼 Business Development Team
🚛 Valmo Logistics`,
    };

    await transporter.sendMail(mailOptions);
    console.log("✅ Email sent successfully!");
    res.status(201).json(savedProposal);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/application", async (req, res) => {
  try {
    const proposals = await Proposal.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: proposals });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put("/addBankDetails", async (req, res) => {
  try {
    const {
      accountHolderName,
      accountNumber,
      ifscCode,
      bankName,
      branchName,
      qrCode,
    } = req.body;

    const updated = await BankDetails.findOneAndUpdate(
      {}, // filter -> ek hi record ke liye
      {
        accountHolderName,
        accountNumber,
        ifscCode,
        bankName,
        branchName,
        qrCode,
      },
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Bank details updated successfully",
      data: updated,
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

/* --- Get Latest Bank Details --- */
app.get("/bankDetails", async (req, res) => {
  try {
    const bankDetails = await BankDetails.findOne().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: bankDetails });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* --- Update Bank Details with new QR Code --- */
app.put("/updateQR", upload.single("qrCode"), async (req, res) => {
  console.log("update QR call");
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, error: "QR code file missing" });
    }

    // Update last record (example)
    const lastRecord = await BankDetails.findOne().sort({ createdAt: -1 });
    if (!lastRecord) {
      return res
        .status(404)
        .json({ success: false, error: "No bank details found to update" });
    }
    console.log("Uploaded file:", req.file); // <-- ADD THIS
    console.log("Uploaded file (JSON):", JSON.stringify(req.file, null, 2));
    lastRecord.qrCode = req.file.path;
    await lastRecord.save();

    res.status(200).json({ success: true, data: lastRecord });
  } catch (err) {
    console.error("❌ Error in /updateQR:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    // 1. Cloudinary pe upload
    const result = await cloudinary.uploader.upload(req.file.path);

    // 2. Local temp file delete
    fs.unlinkSync(req.file.path);

    // 3. MongoDB me save/update karo
    const updated = await BankDetails.findOneAndUpdate(
      {},
      { qrCode: result.secure_url },
      { new: true, upsert: true }
    );

    // 4. Frontend ko return karo (✅ success flag add kar diya)
    res.json({ success: true, url: result.secure_url, data: updated });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post(
  "/createApplication",
  applicationUpload.fields([
    { name: "photo", maxCount: 1 },
    { name: "aadharCard", maxCount: 1 },
    { name: "panCard", maxCount: 1 },
    { name: "cancelCheque", maxCount: 1 },
    { name: "gstCertificate", maxCount: 1 },
    { name: "addressProof", maxCount: 1 },
    { name: "otherDocuments", maxCount: 10 },
  ]),
  async (req, res) => {
    try {
      // Defensive: ensure req.body is always an object
      const formData = req.body || {};

      // Defensive: ensure req.files is always an object
      const files = req.files || {};

      // Safely extract file paths or fallback to empty string / empty array
      formData.photo = files.photo?.[0]?.path || "";
      formData.aadharCard = files.aadharCard?.[0]?.path || "";
      formData.panCard = files.panCard?.[0]?.path || "";
      formData.cancelCheque = files.cancelCheque?.[0]?.path || "";
      formData.gstCertificate = files.gstCertificate?.[0]?.path || "";
      formData.addressProof = files.addressProof?.[0]?.path || "";
      formData.otherDocuments = (files.otherDocuments || []).map(
        (file) => file.path
      );

      // Convert boolean strings to actual booleans
      formData.hasLoans = formData.hasLoans === "true";
      formData.hasCommercialVehicles =
        formData.hasCommercialVehicles === "true";
      formData.isFamiliarWithLogistics =
        formData.isFamiliarWithLogistics === "true";
      formData.hasLogisticsExperience =
        formData.hasLogisticsExperience === "true";
      formData.hasOtherFranchise = formData.hasOtherFranchise === "true";
      formData.hasLegalIssues = formData.hasLegalIssues === "true";

      // Convert numeric fields safely
      formData.numberOfEmployees = Number(formData.numberOfEmployees) || 0;
      formData.staffCount = Number(formData.staffCount) || 0;

      // Create and save new application
      const newApplication = new ApplicationModel(formData);
      await newApplication.save();

      res.status(201).json({
        success: true,
        message: "Application submitted successfully ✅",
        data: newApplication,
      });
    } catch (error) {
      console.error("❌ Error saving application:", error);
      res.status(400).json({ success: false, message: error.message });
    }
  }
);

app.post("/application/approve", async (req, res) => {
  const { email, name } = req.body;

  try {
    // user search by email + name
    const user = await Proposal.findOne({ email, name });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // random 5 digit id
    const randomId = Math.floor(10000 + Math.random() * 90000);
    const customerId = `VOL_2025/${randomId}`;
    const password = "volma@1234"; // default password

    // ✅ Save into Customer Collection
    const newCustomer = new Customer({
      name,
      email,
      customerId,
      password,
    });
    await newCustomer.save();
    console.log(email);
    // ✅ send mail
    await transporter.sendMail({
      from: "hello@valmodeliver.in",
      to: email,
      subject: "Approval of Your Valmo Franchise Application – Action Required",
      html: `
        <p>Dear ${name},</p>
        <p>Greetings from Valmo Logistics.</p>
        <p>We are delighted to inform you that your Valmo Franchise application has been successfully approved.</p>
        <p><b>Customer ID:</b> ${customerId}<br/>
        <b>Password:</b> ${password}</p>
        <p>Please login to your Partner Portal and complete the approval fee payment.</p>
        <p>Best Regards,<br/>Valmo Logistics Team</p>
      `,
    });

    res.json({ success: true, message: "Approval mail sent & customer saved" });
  } catch (err) {
    console.error("Approval Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/application/agreement", async (req, res) => {
  const { email, name } = req.body;

  try {
    // user search by email + name in Proposal
    const user = await Proposal.findOne({ email, name });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found in Proposal" });
    }

    // fetch credentials from Customer collection
    const customer = await Customer.findOne({ email, name });
    if (!customer) {
      return res
        .status(404)
        .json({ success: false, message: "Customer credentials not found" });
    }

    // send mail with dynamic values
    await transporter.sendMail({
      from: "hello@valmodeliver.in",
      to: email,
      subject: "Valmo Franchise Agreement – Payment Required to Access",
      text: `Subject: Valmo Franchise Agreement – Payment Required to Access

Dear ${name},

Greetings from Valmo Logistics.

We are pleased to inform you that your Valmo Franchise Agreement process has been initiated for your approved location and PIN code:

PIN Code: 110057
Location: Vasant Vihar-1, Vasant Vihar-2

Next Step – Agreement Fee Payment

To complete and access your franchise agreement, please log in to your Valmo Partner Portal using the credentials below and make the Agreement Fee payment of ₹90,100.

Login Credentials:
Customer ID: ${customer.customerId}
Password: ${customer.password}

Partner Portal Link: https://valmodeliver.in/portal

Important:
The agreement will be finalised and available for you to view and download directly from your partner portal once payment is successfully processed.

No need to sign and send the agreement separately — all approvals will be digitally recorded in your portal.

---

After payment confirmation, our onboarding team will complete your franchise setup and provide access to all operational resources in your portal.

---

For any queries or assistance, please contact:
Phone: +91 9654230611
Email: support@valmodeliver.in
Website: https://valmodeliver.in/

We look forward to completing your onboarding and starting a successful business journey together.

Best Regards,
${name}
Business Development Team
Valmo Logistics`,
    });

    res.json({ success: true, message: "Agreement mail sent" });
  } catch (err) {
    console.error("Agreement Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get("/customer/credentials", async (req, res) => {
  try {
    const { email } = req.query; // ?email=...
    const customer = await Customer.findOne({ email });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.json({
      customerId: customer.customerId,
      password: customer.password,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

transporter.verify(function (error, success) {
  if (error) {
    console.log("SMTP Error:", error);
  } else {
    console.log("Server is ready to send emails");
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
});
