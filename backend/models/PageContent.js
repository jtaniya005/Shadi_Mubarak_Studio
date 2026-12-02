import mongoose from "mongoose";

const pageContentSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    hero: {
      eyebrow: { type: String, default: "INDIA'S PREMIER LUXURY WEDDING STUDIO" },
      titleLine1: { type: String, default: "Orchestrate Your Sacred Union with" },
      titleHighlight: { type: String, default: "Timeless Royal Elegance" },
      subtitle: {
        type: String,
        default:
          "Discover handpicked heritage palaces, master khansamas, bespoke mandap designers, and intelligent cultural ceremony planning — all curated in one serene studio."
      },
      image: { type: String, default: "/images/hero/hero-palace.jpg" }
    },
    studioSpotlight: {
      eyebrow: { type: String, default: "COUPLE'S COMMAND CENTER" },
      title: { type: String, default: "The SubhVivah Wedding Studio" },
      description: {
        type: String,
        default:
          "Leave the stress of chaotic notebooks behind. Our private studio puts your wedding countdown arch, cultural ceremony timelines (Roka, Haldi, Chooda, Sangeet, Saat Phere), visual table seating studio, and itemized budget donut in one serene place."
      },
      ctaText: { type: String, default: "Enter Wedding Studio & Planner" }
    },
    vipBanner: {
      title: { type: String, default: "SubhVivah VIP Wedding Director Service" },
      description: {
        type: String,
        default:
          "Require private haveli inspections, rare nakshatra pandit bookings, or bespoke menu curation? Our Senior Wedding Directors handle every negotiation and on-site protocol on your behalf."
      },
      ctaText: { type: String, default: "Request Private Consultation" },
      phoneNumber: { type: String, default: "+91 800-SUBH-VIVAH" }
    },
    categories: { type: [mongoose.Schema.Types.Mixed], default: [] },
    stories: { type: [mongoose.Schema.Types.Mixed], default: [] },
    muhurats: { type: [mongoose.Schema.Types.Mixed], default: [] },
    popularPackages: { type: [mongoose.Schema.Types.Mixed], default: [] }
  },
  { timestamps: true }
);

export const PageContent = mongoose.model("PageContent", pageContentSchema);
