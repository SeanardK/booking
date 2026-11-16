'use client';

import { Alert, Anchor, Button, PasswordInput, Stack, Text, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import Link from 'next/link';
import { useState } from 'react';
import { toProblem } from '@/lib/api/errors';
import { AuthCard } from '../../Components/AuthCard';
import { useSession } from '../../hooks/useSession';

export function SignIn() {
  const { signIn } = useSession();
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const form = useForm({
    initialValues: { email: '', password: '' },
    validate: {
      email: (value) => (/^\S+@\S+\.\S+$/.test(value.trim()) ? null : 'Enter a valid email address.'),
      password: (value) => (value.length === 0 ? 'Enter your password.' : null),
    },
  });

  async function submit(values: typeof form.values) {
    setBusy(true);
    setFailure(null);
    try {
      await signIn(values.email.trim(), values.password);
    } catch (error) {
      const problem = toProblem(error);
      form.setErrors(problem.fields);
      setFailure(Object.keys(problem.fields).length === 0 ? problem.message : null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard title="Sign in" subtitle="Book a room without double booking.">
      <form onSubmit={form.onSubmit(submit)} noValidate>
        <Stack gap="sm">
          {failure ? (
            <Alert color="red" variant="light" role="alert">
              {failure}
            </Alert>
          ) : null}
          <TextInput
            label="Email"
            type="email"
            autoComplete="email"
            required
            {...form.getInputProps('email')}
          />
          <PasswordInput
            label="Password"
            autoComplete="current-password"
            required
            {...form.getInputProps('password')}
          />
          <Button type="submit" loading={busy} fullWidth>
            Sign in
          </Button>
          <Text fz="sm" c="dimmed">
            No account yet?{' '}
            <Anchor component={Link} href="/register" fw={700}>
              Create one
            </Anchor>
          </Text>
        </Stack>
      </form>
    </AuthCard>
  );
}
