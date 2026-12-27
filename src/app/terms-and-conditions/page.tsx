import type { Metadata } from 'next';
import Link from 'next/link';
import { AppConstants } from '@/lib/constants';
import LegalLayout, { LegalSection } from '@/components/LegalLayout';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description:
    'Terms and Conditions governing tournament hosting, virtual Khela Coins, fair play, and 3-hour winner prize claims on KhelaHost.',
  alternates: {
    canonical: '/terms-and-conditions',
  },
  openGraph: {
    title: 'Terms & Conditions | KhelaHost',
    description:
      'Terms and Conditions governing tournament hosting, participation, and prize claims on KhelaHost.',
    url: '/terms-and-conditions',
  },
};

const TOC = [
  { id: 'acceptance', label: '1. Acceptance of Terms' },
  { id: 'accounts', label: '2. User & Guest Accounts' },
  { id: 'host-duties', label: '3. Host Responsibilities' },
  { id: 'player-rules', label: '4. Player Conduct & Fair Play' },
  { id: 'winner-window', label: '5. 3-Hour Claim Window' },
  { id: 'payouts', label: '6. Prize Payout Disclaimer' },
  { id: 'screenshots', label: '7. Uploaded Screenshots' },
  { id: 'trademarks', label: '8. Game Trademarks' },
  { id: 'liability', label: '9. Limitation of Liability' },
  { id: 'contact', label: '10. Changes & Contact' },
];

export default function TermsAndConditionsPage() {
  return (
    <LegalLayout
      activePath="/terms-and-conditions"
      badge="Platform Rules & Terms"
      title="Terms & Conditions"
      intro="Please read these Terms & Conditions carefully before hosting or participating in any tournament room on KhelaHost. By accessing or using KhelaHost, you agree to be bound by these terms."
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
          Privacy:{' '}
          <strong className="font-semibold text-[#f7e6c4]">
            <Link
              href="/privacy-policy"
              className="text-[#dfb76c] underline underline-offset-2"
            >
              Privacy Policy
            </Link>
          </strong>
        </>,
      ]}
      toc={TOC}
    >
      <LegalSection id="acceptance" num={1} title="Acceptance of Terms">
        <p>
          By creating an account, browsing tournament lobbies as a guest,
          hosting a room, or participating in a match on KhelaHost, you agree to
          comply with these Terms &amp; Conditions and our{' '}
          <Link
            href="/privacy-policy"
            className="text-[#dfb76c] underline underline-offset-2"
          >
            Privacy Policy
          </Link>
          . If you do not agree, you must not use the service.
        </p>
        <p>
          You confirm that you are at least 13 years old (or the minimum legal
          age required in your region) and have permission to participate in
          online gaming tournaments.
        </p>
      </LegalSection>

      <LegalSection id="accounts" num={2} title="User & Guest Accounts">
        <ul>
          <li>
            <strong>Registered Accounts:</strong> Hosting and joining
            tournaments require signing in with a verified email and password
            account (and {AppConstants.hostTournamentCost} virtual Khela Coins
            per action). You are responsible for keeping your login credentials
            confidential and for all activity performed under your account.
          </li>
          <li>
            <strong>Virtual Khela Coins:</strong> New accounts receive{' '}
            {AppConstants.signupBonusCoins} Welcome Coins, plus free Coins via
            Daily Login (+{AppConstants.dailyLoginReward}/day) and optional
            Rewarded Ads (+{AppConstants.watchAdReward}/ad, up to{' '}
            {AppConstants.maxDailyAdWatches} ads/day). Khela Coins are non-cash
            virtual points with zero monetary value, cannot be purchased or
            withdrawn for real currency, and entry coins are non-refundable
            after unlocking a room.
          </li>
          <li>
            <strong>Guest Access:</strong> Guest users may browse public
            tournament lobbies only and cannot host or join tournaments without
            signing in. Guest session access is temporary and may be lost upon
            signing out or clearing app data.
          </li>
          <li>
            <strong>Accurate Information:</strong> You agree to provide an
            accurate in-game nickname/gamer tag when registering for a room and
            accurate payout details when claiming a prize.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="host-duties" num={3} title="Host Responsibilities">
        <p>Tournament hosts who create rooms on KhelaHost agree to:</p>
        <ul>
          <li>
            Provide accurate match schedules, player limits, rules, and
            authentic in-game Room ID and Password credentials on time.
          </li>
          <li>
            Manage room status honestly (<em>Scheduled</em>, <em>Live</em>,{' '}
            <em>Completed</em>, <em>Closed</em>) and remove/reject only players
            who violate stated tournament rules.
          </li>
          <li>
            Review submitted winner proof screenshots fairly and issue any
            advertised prizes promptly to verified winners via their submitted
            payment phone number.
          </li>
        </ul>
      </LegalSection>

      <LegalSection
        id="player-rules"
        num={4}
        title="Player Conduct & Fair Play"
      >
        <p>
          All participants must uphold sportsmanship and fair competition.
          Strictly prohibited actions include:
        </p>
        <ul>
          <li>
            Using hacks, cheats, mods, emulators (where prohibited by room
            rules), teaming, or exploiting game bugs.
          </li>
          <li>
            Sharing private Room IDs or Passwords with unregistered third
            parties.
          </li>
          <li>
            Submitting forged, edited, duplicated, or unrelated screenshots to
            falsely claim tournament prizes.
          </li>
          <li>Harassing, impersonating, or abusing hosts or other players.</li>
        </ul>
        <p>
          Hosts reserve the right to remove rule-breakers from a lobby or reject
          fraudulent winner claims.
        </p>
      </LegalSection>

      <LegalSection
        id="winner-window"
        num={5}
        title="3-Hour Winner Submission Window"
      >
        <p>
          Once a host marks a match as <strong>Completed</strong>, eligible
          registered participants have <strong>3 hours</strong> from the
          completion timestamp to upload their victory screenshot and payment
          phone number (along with wallet/payment method such as bKash, Nagad,
          Rocket, Upay, Bank, or Other).
        </p>
        <div className="rounded-xl border border-[#10b981]/28 bg-[#10b981]/8 px-4 py-3 text-[13.5px] text-[#a7f3d0]">
          <strong>Deadline Enforcement:</strong> When the 3-hour countdown
          expires, new winner claim submissions and edits are automatically
          locked. Claims submitted before the deadline remain visible to the
          host for review and payout processing.
        </div>
      </LegalSection>

      <LegalSection
        id="payouts"
        num={6}
        title="Prize Payouts & Platform Role"
      >
        <p>
          <strong>
            KhelaHost is a tournament coordination and lobby management tool
            only.
          </strong>{' '}
          KhelaHost does not collect entry fees, hold escrow funds, process
          payments, or guarantee prize payouts.
        </p>
        <ul>
          <li>
            All prize pools advertised in a room are offered solely by the
            individual tournament host.
          </li>
          <li>
            Hosts are independently responsible for verifying winners and
            sending payouts directly to the winner&apos;s submitted phone
            number/payment wallet.
          </li>
          <li>
            Participants enter tournaments and share payout contact numbers at
            their own discretion. Verify the trustworthiness of hosts before
            participating in prize events.
          </li>
        </ul>
      </LegalSection>

      <LegalSection
        id="screenshots"
        num={7}
        title="Uploaded Content & Third-Party Image Hosting"
      >
        <p>
          When you upload a victory screenshot, you grant KhelaHost and the
          tournament host permission to display and inspect that image for match
          verification. Screenshots are uploaded to third-party free image
          hosting services (Freeimage.host / Catbox.moe), and you confirm that
          any image you upload does not violate copyright, privacy, or
          applicable laws.
        </p>
      </LegalSection>

      <LegalSection
        id="trademarks"
        num={8}
        title="Independent Platform & Game Trademarks"
      >
        <p>
          KhelaHost is an independent community tournament tool and is{' '}
          <strong>not affiliated with, sponsored by, or endorsed by</strong> the
          publishers or owners of PUBG Mobile, Free Fire, eFootball, Call of
          Duty Mobile, Valorant Mobile, Mobile Legends, Clash Royale, Clash of
          Clans, or any payment wallet providers (bKash, Nagad, Rocket, Upay).
          All game names, logos, and trademarks belong to their respective
          owners.
        </p>
      </LegalSection>

      <LegalSection
        id="liability"
        num={9}
        title="Disclaimer & Limitation of Liability"
      >
        <p>
          KhelaHost is provided on an{' '}
          <strong>&quot;AS IS&quot; and &quot;AS AVAILABLE&quot;</strong> basis
          without warranties of any kind. To the fullest extent permitted by
          law, KhelaHost and its developers shall not be liable for any unpaid
          prizes, tournament disputes between hosts and players, network
          interruptions, lost data, or third-party image host downtime.
        </p>
      </LegalSection>

      <LegalSection id="contact" num={10} title="Modifications & Contact">
        <p>
          We reserve the right to update these Terms &amp; Conditions or suspend
          accounts/rooms that abuse the platform at any time. Questions or
          reports can be submitted via our project repository:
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
            <strong>Privacy Policy:</strong>{' '}
            <Link
              href="/privacy-policy"
              className="text-[#dfb76c] underline underline-offset-2"
            >
              View Privacy Policy
            </Link>
          </li>
        </ul>
      </LegalSection>
    </LegalLayout>
  );
}
