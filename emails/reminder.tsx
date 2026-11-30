import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Tailwind,
  Text,
  pixelBasedPreset,
} from "react-email";

export interface ReminderEmailProps {
  title: string;
  body: string;
}

export function ReminderEmail({ title, body }: ReminderEmailProps) {
  return (
    <Html lang="en">
      <Tailwind
        config={{
          presets: [pixelBasedPreset],
          theme: {
            extend: {
              colors: {
                cream: "#f7f0e5",
                card: "#fffdf8",
                ink: "#231f1b",
                muted: "#6f675e",
                teal: "#167c80",
                line: "#e4d4bc",
              },
            },
          },
        }}
      >
        <Head />
        <Body className="bg-cream font-sans">
          <Preview>{title}</Preview>
          <Container className="mx-auto my-8 max-w-lg rounded-3xl bg-card px-8 py-8">
            <Section>
              <Text className="text-xs font-bold uppercase tracking-widest text-teal">
                $aveStreak reminder
              </Text>
              <Heading className="text-2xl font-semibold text-ink">{title}</Heading>
              <Text className="text-base leading-7 text-ink">{body}</Text>
              <Text className="text-sm leading-6 text-muted">
                This email never includes dollar amounts, balances, or account details.
                You can turn reminder types off in the app.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
