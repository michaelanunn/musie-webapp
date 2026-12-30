import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";

const Email = () => (
  <a className="break-words underline decoration-brass/60 underline-offset-4 hover:text-accent" href="mailto:michaelalouisenunn@gmail.com">
    michaelalouisenunn@gmail.com
  </a>
);

const LegalDates = () => (
  <div className="space-y-1 text-sm text-muted-foreground">
    <p>Effective Date: December 30, 2026</p>
    <p>Last Updated: December 30, 2026</p>
  </div>
);

const LegalSection = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="space-y-3">
    <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
    <div className="space-y-3 text-foreground/85">{children}</div>
  </section>
);

const Subsection = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="space-y-2">
    <h3 className="font-semibold text-foreground">{title}</h3>
    <div className="space-y-2">{children}</div>
  </div>
);

const LegalList = ({ items }: { items: ReactNode[] }) => (
  <ul className="list-disc space-y-2 pl-5">
    {items.map((item, index) => <li key={index}>{item}</li>)}
  </ul>
);

const PrivacyPolicy = () => (
  <>
    <div className="space-y-4 text-foreground/85">
      <p>Welcome to Musie (&quot;Musie,&quot; &quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). This Privacy Policy explains how we collect, use, store, share, and protect your information when you access or use the Musie web application, website, and related services (collectively, the &quot;Service&quot;).</p>
      <p>By creating an account or using Musie, you agree to the collection and use of information in accordance with this Privacy Policy. If you have questions or requests regarding your privacy, contact us at <Email />.</p>
    </div>

    <LegalSection title="1. Information We Collect">
      <Subsection title="A. Information You Provide Directly">
        <LegalList items={[
          <><strong>Account &amp; Profile Information:</strong> Name, username, email address, password (stored in hashed form), profile photo, bio, instrument(s) played, and musical interests.</>,
          <><strong>User Content &amp; Recordings:</strong> Audio recordings, practice clips, video clips, captions, comments, likes, and practice notes you upload or post to Musie.</>,
          <><strong>Practice &amp; Activity Logs:</strong> Practice session dates, pieces, durations, journal notes, and streaks you log on the platform.</>,
          <><strong>Support Communications:</strong> Information you provide when emailing <Email /> for customer support, feedback, or copyright inquiries.</>,
        ]} />
      </Subsection>
      <Subsection title="B. Information Collected Through Third-Party Sign-In (OAuth)">
        <p>If you sign up or log in using Google, we receive basic profile details authorized by you during sign-in, such as your name, email address, and profile avatar. We do not receive or store your Google account password.</p>
      </Subsection>
      <Subsection title="C. Information Collected Automatically">
        <p><strong>Usage &amp; Device Data:</strong> Browser type, operating system, device type, referring URLs, pages viewed, features used, and timestamps of your interactions. When you connect to the Service, hosting and infrastructure providers may process your IP address and other technical request data to deliver and secure the Service. Lovable&apos;s visitor analytics does not keep IP addresses, as explained below.</p>
        <p><strong>Cookies &amp; Local Storage:</strong> Essential session tokens required to keep you signed in and maintain security, plus temporary session storage that returns you to a shared post after sign-in.</p>
      </Subsection>
      <Subsection title="D. Lovable Visitor Analytics">
        <p>We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal.</p>
        <p>We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn&apos;t identify you.</p>
        <p>Lovable&apos;s visitor analytics uses no cookies, stores nothing on your device, doesn&apos;t keep IP addresses and doesn&apos;t identify visitors. Lovable collects this data for us. <a className="underline decoration-brass/60 underline-offset-4 hover:text-accent" href="https://lovable.dev/privacy">Lovable&apos;s privacy policy</a> explains how it handles it.</p>
        <p>It records the pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and which buttons and links they click. Detailed data is kept for 90 days and daily summaries for a year.</p>
      </Subsection>
      <Subsection title="E. Hosting Cookie">
        <p>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p>
      </Subsection>
    </LegalSection>

    <LegalSection title="2. How We Use Your Information">
      <p>We use the information we collect to:</p>
      <LegalList items={[
        <><strong>Operate and Provide the Service:</strong> Authenticate your account, host and stream your audio and video clips, display social feeds, and track practice streaks.</>,
        <><strong>Facilitate Social Connections:</strong> Allow other signed-in users to discover your profile, listen to or watch your shared clips, follow you, and interact with your posts.</>,
        <><strong>Maintain Safety &amp; Platform Integrity:</strong> Detect, prevent, and address spam, abuse, unauthorized access, security threats, and copyright infringement.</>,
        <><strong>Improve Musie:</strong> Analyze aggregated usage trends, troubleshoot bugs, and develop new features for musicians.</>,
        <><strong>Communicate With You:</strong> Send essential transactional emails, such as account verification, password resets, and policy updates, and respond to support inquiries.</>,
      ]} />
      <p>We do not sell your personal information or your audio recordings to third parties.</p>
    </LegalSection>

    <LegalSection title="3. How Your Information Is Shared">
      <LegalList items={[
        <><strong>Other Musie Users:</strong> Other signed-in members can see your username, profile details, posted audio or video clips, captions, comments, likes, and follows as part of the social features. Your saved posts and practice journal are account-specific.</>,
        <><strong>Service Providers &amp; Infrastructure Partners:</strong> We share data with trusted third-party infrastructure providers to run Musie, including cloud hosting, database storage, media file storage, authentication providers, and analytics tools.</>,
      ]} />
      <LegalList items={[
        <><strong>Supabase:</strong> Provides authentication, database storage, and profile-picture storage. It receives your sign-in information and stores your account, profile, posts, comments, likes, follows, saved posts, and practice records.</>,
        <><strong>Cloudflare R2:</strong> Stores audio and video post files, sheet-music PDFs, and short music previews, and serves them through short-lived links.</>,
        <><strong>Google:</strong> Handles Google sign-in when you choose it and shares the profile details you authorize. Google Fonts delivers the fonts used by Musie, so your browser contacts Google to load them.</>,
        <><strong>Lovable:</strong> Provides hosting and the visitor analytics described above.</>,
      ]} />
      <LegalList items={[
        <><strong>Legal &amp; Safety Compliance:</strong> We may disclose information if required by law, subpoena, or court order, or when necessary to protect the rights, safety, or property of Musie, our users, or the public.</>,
        <><strong>Business Transfers:</strong> If Musie is involved in a merger, acquisition, or asset sale, user information may be transferred as part of that transaction, subject to the commitments in this Privacy Policy.</>,
      ]} />
    </LegalSection>

    <LegalSection title="4. Data Retention & Deletion">
      <p>We retain your personal information and User Content for as long as your account remains active or as needed to provide the Service.</p>
      <p>You may edit your profile or delete individual posts at any time through the app.</p>
      <p>You may request complete deletion of your account and associated data by emailing <Email />. Upon receiving a verified deletion request, we will delete or anonymize your personal data within 30 days, except where retention is required by law or for legitimate security or backup purposes.</p>
    </LegalSection>

    <LegalSection title="5. Your Privacy Rights">
      <p>Depending on your location, including under the Virginia Consumer Data Protection Act, CCPA/CPRA, or GDPR, you may have the right to:</p>
      <LegalList items={[
        "Access the personal information we hold about you.",
        "Correct inaccurate or outdated profile information.",
        "Delete your personal information and account.",
        "Export or obtain portability of your uploaded User Content and practice records.",
        "Withdraw consent or object to certain non-essential data processing.",
      ]} />
      <p>To exercise any of these rights, email <Email />.</p>
    </LegalSection>

    <LegalSection title="6. Children’s Privacy">
      <p>Musie is not intended for children under 13 years of age, or under 16 in jurisdictions where a higher age of digital consent applies. We do not knowingly collect personal information from children under 13. If you believe a child under 13 has created an account, please contact <Email /> so we can promptly remove the account and associated data.</p>
    </LegalSection>

    <LegalSection title="7. Security">
      <p>We implement industry-standard technical and organizational safeguards, including HTTPS/TLS encryption in transit, encrypted storage, access controls, and hashed credentials, to protect your account and audio files. However, no online platform can guarantee 100% security, and you are responsible for maintaining the confidentiality of your login credentials.</p>
    </LegalSection>

    <LegalSection title="8. Changes to This Privacy Policy">
      <p>We may update this Privacy Policy from time to time. If we make material changes, we will update the &quot;Last Updated&quot; date above and notify you via the web app or email. Continued use of Musie after changes take effect constitutes acceptance of the revised policy.</p>
    </LegalSection>

    <LegalSection title="9. Contact Us">
      <p>For privacy questions, data requests, or support:</p>
      <p>Musie Support<br />Email: <Email /></p>
    </LegalSection>
  </>
);

const Terms = () => (
  <>
    <div className="space-y-4 text-foreground/85">
      <p>These Terms and Conditions (&quot;Terms&quot;) govern your access to and use of the Musie web application and services (&quot;Musie,&quot; &quot;Service,&quot; &quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). By accessing or using Musie, you agree to be bound by these Terms. If you do not agree, do not use the Service.</p>
    </div>

    <LegalSection title="1. Eligibility & Account Registration">
      <p><strong>Minimum Age:</strong> You must be at least 13 years old, or the minimum age of digital consent in your country, to use Musie. If you are under 18, you represent that you have permission from a parent or legal guardian.</p>
      <p><strong>Account Security:</strong> You agree to provide accurate registration information and keep your login credentials secure. You are responsible for all activity occurring under your account. Notify us immediately at <Email /> if you suspect unauthorized access.</p>
    </LegalSection>

    <LegalSection title="2. User Content & Ownership">
      <p><strong>You Retain Ownership:</strong> You retain full ownership and intellectual property rights to the original audio recordings, practice clips, performances, text, and other materials you upload to Musie (&quot;User Content&quot;).</p>
      <p><strong>License Granted to Musie:</strong> By uploading or posting User Content on Musie, you grant us a non-exclusive, worldwide, royalty-free, transferable, sublicensable license to host, store, transcode, stream, display, reproduce, and distribute your User Content solely as necessary to operate, display, promote, and improve the Service, including displaying your posts to other users. This license ends when you delete your User Content or account, except to the extent content was shared or re-shared by others within the Service or retained in routine system backups.</p>
    </LegalSection>

    <LegalSection title="3. Music Copyright & Intellectual Property Rules">
      <p>Because Musie is a musical social network, you represent and warrant that for all User Content you upload:</p>
      <LegalList items={[
        "You own all rights to the recording and composition, or you have obtained all necessary licenses, permissions, or fair-use rights to record and share the performance on Musie.",
        "Your User Content does not infringe the copyright, trademark, publicity, or privacy rights of any third party.",
        "You will not upload commercial master recordings, pirated tracks, or audio you did not perform or have authorization to distribute.",
      ]} />
      <Subsection title="Copyright / DMCA Takedown Policy">
        <p>If you believe content on Musie infringes your copyright, send a written notice to <Email /> containing:</p>
        <LegalList items={[
          "Identification of the copyrighted work claimed to be infringed.",
          "The URL or specific description of where the allegedly infringing material is located on Musie.",
          "Your contact information, including name, address, telephone number, and email.",
          "A statement that you have a good-faith belief that the disputed use is not authorized by the copyright owner, its agent, or the law.",
          "A statement, under penalty of perjury, that the information in your notice is accurate and that you are the copyright owner or authorized to act on the owner’s behalf, along with your physical or electronic signature.",
        ]} />
        <p>We reserve the right to remove allegedly infringing content and terminate repeat infringers.</p>
      </Subsection>
    </LegalSection>

    <LegalSection title="4. Acceptable Use & Community Conduct">
      <p>When using Musie, you agree not to:</p>
      <LegalList items={[
        "Post content that is unlawful, harassing, hateful, defamatory, sexually explicit, violent, or abusive toward other musicians or users.",
        "Impersonate any person, artist, or entity, or misrepresent your affiliation.",
        "Upload malware, viruses, or malicious code, or attempt to disrupt, overload, or reverse-engineer Musie’s servers, APIs, or security controls.",
        "Scrape, harvest, or bulk-download audio files, user profiles, or data from Musie using automated bots without our prior written permission.",
        "Use Musie for unauthorized commercial spam, pyramid schemes, or deceptive promotions.",
      ]} />
      <p>We reserve the right, but have no obligation, to review, remove, or restrict any User Content or suspend accounts that violate these Terms.</p>
    </LegalSection>

    <LegalSection title="5. Intellectual Property of Musie">
      <p>All software, source code, UI/UX design, branding, logos, trademarks, and features of Musie, excluding User Content, are owned by Musie and protected by copyright, trademark, and other intellectual property laws. You may not copy, modify, distribute, or create derivative works of the Musie platform without written permission.</p>
    </LegalSection>

    <LegalSection title="6. Third-Party Services & Links">
      <p>Musie may integrate with third-party authentication providers, cloud services, or external links. We are not responsible for the content, availability, or privacy practices of third-party services.</p>
    </LegalSection>

    <LegalSection title="7. Termination">
      <p><strong>By You:</strong> You may stop using Musie and request account deletion at any time by contacting <Email />.</p>
      <p><strong>By Us:</strong> We may suspend or terminate your access to Musie at any time, with or without notice, if you violate these Terms, infringe third-party copyrights, or create risk or legal exposure for Musie or its users.</p>
    </LegalSection>

    <LegalSection title="8. Disclaimers">
      <p>THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT, OR UNINTERRUPTED AVAILABILITY. We do not guarantee that audio uploads, practice streaks, or user data will never experience downtime or loss. Please maintain personal backups of your important recordings.</p>
    </LegalSection>

    <LegalSection title="9. Limitation of Liability">
      <p>TO THE MAXIMUM EXTENT PERMITTED BY LAW, MUSIE AND ITS FOUNDER, AFFILIATES, AND SERVICE PROVIDERS SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF DATA, PROFITS, OR GOODWILL ARISING OUT OF YOUR USE OF OR INABILITY TO USE THE SERVICE. IN NO EVENT SHALL MUSIE’S TOTAL LIABILITY EXCEED THE GREATER OF $50 USD OR THE AMOUNT YOU PAID MUSIE IN THE PAST 12 MONTHS.</p>
    </LegalSection>

    <LegalSection title="10. Indemnification">
      <p>You agree to indemnify, defend, and hold harmless Musie and its founder, affiliates, and contractors from any claims, liabilities, damages, losses, and expenses, including reasonable attorneys’ fees, arising out of your User Content, your violation of these Terms, or your violation of any third-party rights, including music copyrights.</p>
    </LegalSection>

    <LegalSection title="11. Governing Law & Dispute Resolution">
      <p>These Terms are governed by and construed in accordance with the laws of the Commonwealth of Virginia, United States, without regard to conflict-of-law principles. Any disputes arising under these Terms shall be resolved exclusively in the state or federal courts located in Arlington County or the Eastern District of Virginia, and you consent to personal jurisdiction in those courts.</p>
    </LegalSection>

    <LegalSection title="12. Changes to These Terms">
      <p>We may modify these Terms at any time. Updated Terms will be posted with a revised &quot;Last Updated&quot; date. By continuing to use Musie after revised Terms become effective, you agree to the updated Terms.</p>
    </LegalSection>

    <LegalSection title="13. Contact Information">
      <p>For questions, legal notices, copyright claims, or support:</p>
      <p>Musie Support<br />Email: <Email /></p>
    </LegalSection>
  </>
);

const About = () => {
  const { pathname } = useLocation();
  const privacy = pathname === "/about/privacy";
  const terms = pathname === "/about/terms";

  return (
    <Layout>
      <div className="mx-auto max-w-2xl px-6 py-8">
        <Button variant="ghost" asChild className="mb-8 -ml-3 gap-2">
          <Link to={privacy || terms ? "/about" : "/profile"}>
            <ArrowLeft className="h-4 w-4" />
            {privacy || terms ? "Back to About" : "Back to Profile"}
          </Link>
        </Button>
        <h1 className="mb-6 text-3xl font-semibold tracking-tight">{privacy ? "Privacy Policy" : terms ? "Terms of Service" : "About Musie"}</h1>
        {!privacy && !terms ? (
          <>
            <p className="mb-10 leading-7 text-muted-foreground">A place for musicians to share their playing, discover music, and keep a record of their practice.</p>
            <div className="divide-y divide-border border-y border-border">
              {[{ title: "Privacy Policy", to: "/about/privacy" }, { title: "Terms of Service", to: "/about/terms" }].map(item => (
                <Link key={item.to} to={item.to} className="flex items-center justify-between py-5 font-medium hover:text-accent">
                  {item.title}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </>
        ) : (
          <article className="space-y-8 text-sm leading-7 sm:text-base">
            <LegalDates />
            {privacy ? <PrivacyPolicy /> : <Terms />}
          </article>
        )}
      </div>
    </Layout>
  );
};

export default About;
