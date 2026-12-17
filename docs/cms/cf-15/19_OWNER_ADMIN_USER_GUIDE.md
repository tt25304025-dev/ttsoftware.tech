# 19. Owner Admin User Guide (CF-15)

## Managing Content Without Code Deployments
Sign in at `https://ttsoftware.tech/admin` (protected by Cloudflare Access). Every Admin module now displays a **Public placement** banner at the top of the page and a green confirmation banner when changes are saved to D1.

### Key Rules
1. **Publication & Active Controls:** Items with a `Publication Status` (`Services`, `Projects`, `FAQ`) must be set to `PUBLISHED` **and** `Active` to appear on the public website. Setting status to `DRAFT` or unchecking `Active` hides them immediately.
2. **Bilingual Support (EN / JA):** Enter Japanese translations in `*_ja` fields. If a Japanese field is left blank, the site automatically falls back to the English text.
3. **FAQ Placement (`/admin/faq`):** Use the `page` field (`home`, `process`, or `solutions`) to control which page displays each FAQ. Home FAQs also update Google `FAQPage` structured data automatically.
4. **Projects & Internal Products (`/admin/projects`):** Control visibility on Solutions -> **Our Work** using `Publication Status = PUBLISHED`, `Active`, and `Solutions Visible`.
5. **Testimonials (`/admin/testimonials`):** The Homepage **Client Feedback** section appears automatically when at least one testimonial is `Active`, and hides completely when none are active.
6. **WhatsApp (`/admin/settings`):** Enter your real international WhatsApp number (e.g. `+81...` or `+94...`). Leaving it blank hides all WhatsApp buttons and cards automatically.
7. **Media Library (`/admin/media`):** Upload images/videos to R2 and select them in Services, Projects, Team, or Stories. Referenced media cannot be deleted until unlinked.
