import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Delete your account",
  description:
    "How to delete your iFindHouse account and personal data, from the app or by email.",
};

const UPDATED = "16 December 2026";
const REQUEST =
  "mailto:official@ifindhouse.in?subject=Delete%20my%20iFindHouse%20account&body=Please%20delete%20my%20iFindHouse%20account.%0A%0ARegistered%20mobile%20number%20or%20email%3A%20";

export default function DeleteAccountPage() {
  return (
    <section className="container legal">
      <div className="legal-inner">
        <p className="legal-eyebrow">Your data</p>
        <h1>Delete your account</h1>
        <p className="legal-updated">Last updated: {UPDATED}</p>

        <p>
          You can delete your iFindHouse account at any time. This applies to the iFindHouse app on
          Android and iPhone and to app.ifindhouse.in, which all use the same account.
        </p>

        <h2>Delete it in the app</h2>
        <ol>
          <li>Open the iFindHouse app and sign in.</li>
          <li>
            Go to <strong>Account</strong> → <strong>Terms &amp; privacy</strong> →{" "}
            <strong>Privacy &amp; data</strong>.
          </li>
          <li>
            Tap <strong>Delete my account</strong> and confirm.
          </li>
        </ol>
        <p>Your account is deleted straight away and you are signed out on every device.</p>

        <h2>Or ask us by email</h2>
        <p>
          If you can&rsquo;t use the app, email{" "}
          <a href={REQUEST}>official@ifindhouse.in</a> from the email address on your account, or
          tell us the mobile number you sign in with. Use the subject &ldquo;Delete my iFindHouse
          account&rdquo;. We may ask you to confirm the request with a one-time code, and we delete
          the account within 30 days.
        </p>

        <h2>What is deleted</h2>
        <ul>
          <li>Your name, mobile number, email address and sign-in details.</li>
          <li>The contact details on your enquiries, and the messages you wrote to owners.</li>
          <li>The text and attachments of support requests you raised.</li>
          <li>
            If you are an owner: your contact details, and your listings are taken down from the
            Platform.
          </li>
          <li>Any unused plan credits. These cannot be recovered or refunded after deletion.</li>
        </ul>

        <h2>What we keep, and for how long</h2>
        <ul>
          <li>
            Payment and invoice records, without your name or contact details, for as long as Indian
            tax and accounting law requires.
          </li>
          <li>
            A minimal record that the account existed and was deleted, used to prevent fraud and
            abuse and to show that we completed your request.
          </li>
          <li>Messages written by other people (for example an owner&rsquo;s reply to you).</li>
        </ul>
        <p>
          You don&rsquo;t need to delete your account to remove some of your data. To correct or
          remove specific information, or to ask a question about your data, email{" "}
          <a href="mailto:official@ifindhouse.in">official@ifindhouse.in</a>. See our{" "}
          <a href="/privacy">Privacy Policy</a> for more.
        </p>
      </div>
    </section>
  );
}
