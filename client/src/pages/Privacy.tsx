import AppShell from "../components/layout/AppShell";

export default function Privacy() {
  return (
    <AppShell>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 prose-sm">
        <h1 className="font-display font-extrabold text-2xl text-ink mb-6">Privacy</h1>

        <Section title="What we collect">
          Report content (description, location, people count), optional contact info, and — for volunteers — account
          details like name, email, phone, and the areas you can help in.
        </Section>
        <Section title="Why we collect it">
          To coordinate real rescue efforts: to show volunteers where help is needed, and to let coordinators confirm
          a request has been handled.
        </Section>
        <Section title="How reporter contact info is protected">
          A reporter's phone number and precise coordinates are only ever shown to the volunteer who claims their
          request, or to a coordinator — never publicly, and this is enforced on our servers, not just hidden in the
          interface.
        </Section>
        <Section title="Deleting your data">
          You can request deletion of your account and personal details from your Profile page at any time.
        </Section>
        <Section title="The social-media relay feature">
          Pasted text is processed to extract structured fields (type, urgency, location, people count). It is not
          stored separately or shared beyond RescueGrid — only the structured report you choose to submit is saved.
        </Section>
        <Section title="What we don't do">
          We don't track you for advertising, we don't sell data, and we don't collect any location or usage data
          beyond what the map and request-matching features need to function.
        </Section>

        <p className="text-xs text-ink-soft mt-8 border-t border-border pt-4">
          RescueGrid describes only what is actually implemented here — we don't claim "military-grade encryption"
          or "100% security," because no system can honestly promise that.
        </p>
      </div>
    </AppShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h2 className="font-display font-bold text-ink mb-1.5">{title}</h2>
      <p className="text-sm text-ink-soft leading-relaxed">{children}</p>
    </div>
  );
}
