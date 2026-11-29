import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { login, register } from '../api/users.js'
import { useAuth } from '../auth/context.js'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/Button.jsx'
import TextField from '../components/TextField.jsx'
import { errorCode, errorMessage, serverFieldErrors } from '../lib/errors.js'
import { validateRegister } from '../lib/validation.js'

export default function RegisterPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const validation = validateRegister(form)
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setSubmitting(true)
    try {
      const credentials = { email: form.email.trim(), password: form.password }
      await register({ name: form.name.trim(), ...credentials })
      const { token } = await login(credentials)
      signIn(token)
      toast.success('Dobrodošli v StudyRoom.')
      navigate('/', { replace: true })
    } catch (error) {
      const code = errorCode(error)
      if (code === 'email_taken') {
        setErrors({ email: errorMessage(error) })
      } else if (code === 'validation_failed') {
        setErrors(serverFieldErrors(error))
      } else {
        setFormError(errorMessage(error))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Registracija"
      subtitle="Ustvarite račun za rezervacijo študijskih prostorov."
      footer={
        <>
          Že imate račun?{' '}
          <Link to="/prijava" className="font-semibold text-kombu underline-offset-4 hover:underline">
            Prijavite se
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && (
          <p role="alert" className="rounded-lg border border-brick/30 bg-brick/5 px-4 py-3 text-sm text-brick">
            {formError}
          </p>
        )}
        <TextField
          label="Ime in priimek"
          autoComplete="name"
          value={form.name}
          onChange={update('name')}
          error={errors.name}
        />
        <TextField
          label="E-poštni naslov"
          type="email"
          autoComplete="email"
          placeholder="ime.priimek@student.um.si"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
        />
        <TextField
          label="Geslo"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
          hint="Vsaj 8 znakov."
        />
        <TextField
          label="Ponovite geslo"
          type="password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={update('confirmPassword')}
          error={errors.confirmPassword}
        />
        <Button type="submit" loading={submitting} className="w-full">
          Ustvari račun
        </Button>
      </form>
    </AuthLayout>
  )
}
