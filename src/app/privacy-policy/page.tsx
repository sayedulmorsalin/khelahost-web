import type { Metadata } from 'next';
import Link from 'next/link';
import { AppConstants } from '@/lib/constants';
import LegalLayout, { LegalSection } from '@/components/LegalLayout';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy Policy for KhelaHost mobile and web esports tournament hosting platform, covering accounts, virtual coins, ads, and winner proof uploads.',
  alternates: {
    canonical: '/privacy-policy',
  },
  openGraph: {
    title: 'Privacy Policy | KhelaHost',
    description:
      'Privacy Policy for KhelaHost mobile and web esports tournament hosting platform.',
    url: '/privacy-policy',
  },
};

const TOC = [
  { id: 'info-collect', label: '1. Information We Collect' },
  { id: 'how-use', label: '2. How We Use Information' },
  { id: 'winner-claims', label: '3. Winner Proof & Payout Info' },
  { id: 'third-party', label: '4. Third-Party Services' },
  { id: 'permissions', label: '5. Device Permissions' },
  { id: 'retention', label: '6. Data Retention & Deletion' },
  { id: 'security', label: '7. Data Security' },
  { id: 'children', label: "8. Children's Privacy" },
  { id: 'changes', label: '9. Policy Updates' },
  { id: 'contact', label: '10. Contact Us' },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      activePath="/privacy-policy"
      badge="Legal & Privacy"
      title="Privacy Policy"
      intro="KhelaHost respects your privacy and is committed to protecting the information you share when hosting tournaments, joining matches, or submitting winner victory claims."
      meta={[
        <>
          Effective Date: <strong className="font-semibold text-[#f7e6c4]">{AppConstants.effectiveDate}</strong>
        </>,
        <>
          Website:{' '}
          <strong className="font-semibold text-[#f7e6c4]">
            <a
              href={AppConstants.websiteUrl}
              className="text-[#dfb76c] underline underline-offset-2"
            >
              khelahost.netlify.app
            </a>
          </strong>
        </>,
        <>
          Package ID: <strong className="font-semibold text-[#f7e6c4]">{AppConstants.packageId}</strong>
        </>,
      ]}
      toc={TOC}
    >
      <LegalSection id="info-collect" num={1} title="Information We Collect">
        <p>
          When you use KhelaHost, we collect only the data necessary to run
          tournament lobbies and verify match outcomes:
        </p>
        <ul>
          <li>
            <strong>Account Information:</strong> If you create an account or
            sign in, we collect your email address, display name, and unique
            Firebase User ID (UID). If you continue as a Guest, Firebase assigns
            an anonymous session UID.
          </li>
          <li>
            <strong>Virtual Coin Wallet &amp; Activity:</strong> For signed-in
            accounts, Cloud Firestore stores your non-cash virtual coin balance,
            daily login streak, daily ad watch count, and coin transaction
            history (welcome bonus, daily login rewards, rewarded ad bonuses,
            and tournament entry/host deductions).
          </li>
          <li>
            <strong>Advertising Identifiers (Mobile App):</strong> On Android,
            Google AdMob may collect your device Advertising ID (<code>AD_ID</code>),
            IP address, app interaction data, and diagnostics to serve rewarded
            video ads and prevent ad fraud.
          </li>
          <li>
            <strong>Tournament &amp; Roster Data:</strong> When hosting or
            joining a tournament, we store your gamer tag / display name, join
            timestamp, and tournament configuration details (room title, game
            title, match schedule, rules, prize pool, capacity, and in-game room
            credentials).
          </li>
          <li>
            <strong>Winner Claim &amp; Payout Details:</strong> When submitting
            a victory claim after a match completes, you provide a victory
            screenshot, your payout phone number, preferred wallet/payment
            method (such as bKash, Nagad, Rocket, Upay, Bank, or Other), and
            optional in-game notes.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="how-use" num={2} title="How We Use Information">
        <p>We use your information strictly to operate KhelaHost features:</p>
        <ul>
          <li>
            Authenticate hosts and participants and prevent unauthorized room
            management.
          </li>
          <li>
            Display public tournament lobbies, participant rosters, live
            countdowns, and scheduled room credentials.
          </li>
          <li>
            Enable hosts to verify match winners using uploaded victory
            screenshots and distribute prizes to the winner&apos;s submitted
            payout number.
          </li>
          <li>
            Provide real-time claim status updates (<em>Pending Review</em>,{' '}
            <em>Approved &amp; Paid</em>, or <em>Rejected</em>) and host
            remarks.
          </li>
        </ul>
      </LegalSection>

      <LegalSection
        id="winner-claims"
        num={3}
        title="Winner Screenshots & Payout Phone Numbers"
      >
        <p>
          Within the <strong>3-hour winner claim window</strong> after a match
          is marked completed, registered participants may submit a victory
          screenshot and a payout phone number.
        </p>
        <ul>
          <li>
            Your payout phone number, payment method, and uploaded screenshot
            link are stored in Cloud Firestore under the specific tournament
            room and shared with that tournament&apos;s host so they can verify
            your victory and send your prize.
          </li>
          <li>
            Other tournament participants cannot browse your private payout
            phone number in the claims review view; only you and the room host
            see your submitted claim details.
          </li>
        </ul>
        <div className="rounded-xl border border-[#dfb76c]/28 bg-[#dfb76c]/8 px-4 py-3 text-[13.5px] text-[#f7e6c4]">
          <strong>Important:</strong> Never upload sensitive personal documents
          (such as national IDs, bank passwords, PINs, or private messages) in
          your winner screenshot. Only submit gameplay victory/scoreboard
          screenshots.
        </div>
      </LegalSection>

      <LegalSection
        id="third-party"
        num={4}
        title="Third-Party Services, Ads & Image Hosting"
      >
        <p>
          KhelaHost relies on trusted third-party infrastructure to deliver core
          features:
        </p>
        <ul>
          <li>
            <strong>Google Firebase (Authentication &amp; Cloud Firestore):</strong>{' '}
            Handles user authentication, coin wallet storage, real-time room
            synchronization, and tournament/claim records.
          </li>
          <li>
            <strong>Google AdMob (Android Ads):</strong> The Android app
            integrates Google Mobile Ads SDK to display banner ads, app open ads,
            and opt-in Rewarded Video Ads so players can earn virtual Khela
            Coins. AdMob may process Advertising ID and device telemetry as
            described in{' '}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#dfb76c] underline underline-offset-2"
            >
              Google&apos;s Privacy Policy
            </a>
            .
          </li>
          <li>
            <strong>Free Image Hosting APIs (Freeimage.host &amp; Catbox.moe):</strong>{' '}
            Victory screenshots selected by winners are uploaded to
            Freeimage.host (with Catbox.moe as a fallback provider). These
            services generate a public image URL that is saved in Firestore so
            the host can view the screenshot. Images uploaded to public image
            hosts may be accessible to anyone holding the direct URL and are
            governed by the respective host&apos;s privacy and retention
            policies.
          </li>
          <li>
            <strong>Google Fonts:</strong> Loads typography styles (
            <em>Plus Jakarta Sans</em> and <em>Inter</em>) for the user
            interface.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="permissions" num={5} title="Device Permissions">
        <ul>
          <li>
            <strong>Internet Access:</strong> Required to connect with Firebase
            services, sync live rooms, and upload winner screenshots.
          </li>
          <li>
            <strong>Photo Library / Gallery &amp; Camera:</strong> Requested
            only when you tap <em>Gallery</em> or <em>Camera</em> to pick or
            capture a winner victory screenshot. KhelaHost never accesses your
            photos or camera in the background.
          </li>
        </ul>
      </LegalSection>

      <LegalSection
        id="retention"
        num={6}
        title="Data Retention & Account Deletion"
      >
        <p>
          Tournament room data and winner claim records remain stored in Cloud
          Firestore so hosts and participants can review completed match
          histories and payout statuses.
        </p>
        <p>
          <strong>How to Delete Your Account:</strong> Signed-in users can
          permanently delete their account and virtual wallet ledger directly
          inside the KhelaHost app or web app via{' '}
          <strong>Profile Menu → Delete Account</strong>, the{' '}
          <strong>Delete Account</strong> link in the home footer, inside{' '}
          <strong>Coins &amp; Rewards Wallet → Delete Account</strong>, or
          directly on our dedicated{' '}
          <Link
            href="/delete-account"
            className="text-[#dfb76c] underline underline-offset-2"
          >
            Delete Account page
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection id="security" num={7} title="Data Security">
        <p>
          All communication between the KhelaHost app/website, Firebase, and
          image hosting APIs uses encrypted HTTPS/TLS connections. Room
          credentials (Room ID &amp; Password) also support host-configured
          auto-unlock timers so credentials stay hidden from participants until
          the scheduled reveal time.
        </p>
      </LegalSection>

      <LegalSection id="children" num={8} title="Children's Privacy">
        <p>
          KhelaHost is intended for users aged 13 and older (or the minimum
          digital consent age in your jurisdiction). We do not knowingly collect
          personal data from children under 13. If you believe a child has
          provided personal information, please contact us so we can remove it.
        </p>
      </LegalSection>

      <LegalSection id="changes" num={9} title="Updates to This Policy">
        <p>
          We may update this Privacy Policy from time to time as KhelaHost adds
          new features. Any changes will be posted on this page with an updated
          effective date. Continued use of KhelaHost after updates take effect
          constitutes acceptance of the revised policy.
        </p>
      </LegalSection>

      <LegalSection id="contact" num={10} title="Contact Us">
        <p>
          If you have any questions about this Privacy Policy, data practices,
          or deletion requests, please reach out to the KhelaHost team:
        </p>
        <ul>
          <li>
            <strong>Official Website:</strong>{' '}
            <a
              href={AppConstants.websiteUrl}
              className="text-[#dfb76c] underline underline-offset-2"
            >
              {AppConstants.websiteUrl}
            </a>
          </li>
          <li>
            <strong>Repository &amp; Support:</strong>{' '}
            <a
              href={AppConstants.githubRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#dfb76c] underline underline-offset-2"
            >
              github.com/sayedulmorsalin/khelahost
            </a>
          </li>
          <li>
            <strong>Related Policy:</strong>{' '}
            <Link
              href="/terms-and-conditions"
              className="text-[#dfb76c] underline underline-offset-2"
            >
              Read our Terms &amp; Conditions
            </Link>
          </li>
        </ul>
      </LegalSection>
    </LegalLayout>
  );
}
