# Architecture and interior design studio workflow

This fork adds three built-in studio playbooks. Every bot can read them through `read_skill`:

- **Find studio project leads** researches public project signals and records source links, evidence, fit and deduplication details.
- **Book a studio consultation** checks permission before calls, books only a time the prospect confirms, and honors opt-outs.
- **Notify the owner about a meeting** sends a verified meeting brief through the studio's configured internal channel.

## Set up the team

In the main bot's chat, ask it to create three specialists and give each its matching playbook as its first task:

1. **Project Scout** — find and qualify architecture and interior design projects in the studio's service area.
2. **Consultation Coordinator** — contact only people who requested a call or whose required permission is documented, then arrange consultations.
3. **Studio Coordinator** — notify the owner of confirmed, changed and canceled meetings.

You can start with this request, filling in the bracketed studio details:

```text
Set up our architecture and interior design lead team. Create Project Scout, Consultation Coordinator, and Studio Coordinator. Give each its matching Studio growth playbook as its first task. Our service area is [area], our project types are [types], our minimum project size is [size], and our time zone is [time zone]. Ask me for any other missing lead criteria, calendar connection, calling permission process, working hours, or owner notification channel. Project Scout may research and prepare a weekly sourced lead digest, but must not contact prospects. The Consultation Coordinator may call only when documented permission exists and must honor opt-outs. The Studio Coordinator must report a meeting only after the calendar confirms it.
```

Give the bots the firm's service area, project types, minimum project size, capacity, preferred clients, working hours, time zone, meeting length and owner notification channel. Do not put private client data or credentials in these instructions.

## Connect the studio's tools

Connect a permitted public-web research source, the studio calendar and an internal owner notification channel. Configure a business calling integration only if it supports the firm's jurisdiction and the studio can document permission for each contact. The call playbook will stop when that integration or permission record is missing. Confirm whether the connected calendar and calling provider support the desired actions before relying on unattended booking.

Ask Project Scout to prepare a sample lead digest first. Review the sources and fit criteria, then ask the owner bot to schedule a recurring research routine at a cadence the studio chooses. Keep outreach and booking behind the platform's action approvals while validating the workflow.

## Meeting flow

1. The Scout surfaces a sourced, deduplicated lead and explains why it fits.
2. The Coordinator checks documented contact permission and do-not-contact status before calling. A request to stop is recorded and ends follow-up.
3. The prospect confirms a calendar slot, time zone and format before an event or invitation is created.
4. The Studio Coordinator tells the owner only after the calendar action succeeds, with the source, project summary, attendees, time zone and meeting link.

Publicly visible contact information is not consent to call or message. Local laws and provider requirements vary, so the studio must determine and record the applicable permission before contact. The bots do not bypass site access controls or invent permission, availability or booking success.
