'use client';

import { Alert, Anchor, Button, PasswordInput, Stack, Text, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import Link from 'next/link';
import { useState } from 'react';
import { toProblem } from '@/lib/api/errors';
import { AuthCard } from '../../Components/AuthCard';
import { useSession } from '../../hooks/useSession';

const encoder = new TextEncoder();

export function Register() {
  const { register } = useSession();
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const form = useForm({
    initialValues: { name: '', email: '', password: '' },
    validate: {
      name: (value) => (value.trim().length >= 1 && value.trim().length <= 100 ? null : 'Use 1 to 100 characters.'),
      email: (value) => (/^\S+@\S+\.\S+$/.test(value.trim()) ? null : 'Enter a valid email address.'),
      password: (value) => {
        const size = encoder.encode(value).length;
        return size >= 8 && size <= 72 ? null : 'Use 8 to 72 characters.';
      },
    },
  });

  async function submit(values: typeof form.values) {
    setBusy(true);
    setFailure(null);
    try {
      await register(values.name.trim(), values.email.trim(), values.password);
    } catch (error) {
      const problem = toProblem(error);
      form.setErrors(problem.fields);
      setFailure(Object.keys(problem.fields).length === 0 ? problem.message : null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard title="Create account" subtitle="Reserve rooms by the half hour.">
      <form onSubmit={form.onSubmit(submit)} noValidate>
        <Stack gap="sm">
          {failure ? (
            <Alert color="red" variant="light" role="alert">
              {failure}
            </Alert>
          ) : null}
          <TextInput label="Name" autoComplete="name" required {...form.getInputProps('name')} />
          <TextInput label="Email" type="email" autoComplete="email" required {...form.getInputProps('email')} />
          <PasswordInput
            label="Password"
            description="8 to 72 characters."
            autoComplete="new-password"
            required
            {...form.getInputProps('password')}
          />
          <Button type="submit" loading={busy} fullWidth>
            Create account
          </Button>
          <Text fz="sm" c="dimmed">
            Already registered?{' '}
            <Anchor component={Link} href="/sign-in" fw={700}>
              Sign in
            </Anchor>
          </Text>
        </Stack>
      </form>
    </AuthCard>
  );
}
