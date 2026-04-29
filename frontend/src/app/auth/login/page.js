'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { toast } from 'sonner';
import Input from '@/components/Input';
import Button from '@/components/Button';
import StyledLink from '@/components/Link';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      toast.error('Veuillez renseigner votre email et votre mot de passe.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        router.push('/dashboard');
      } else {
        const data = await response.json();
        toast.error(data.error || 'Identifiants invalides');
      }
    } catch (error) {
      toast.error('Erreur lors de la connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left side - Form */}
      <div className="w-1/2 bg-[#F9FAFB] flex flex-col justify-center items-center px-[140px] py-[55px]">
        <div className="w-full max-w-[282px] flex flex-col gap-[202px]">
          {/* Logo */}
          <div>
            <Image src="/logo_primary.svg" alt="Abricot" width={140} height={25} />
          </div>

          {/* Form Container */}
          <div className="flex flex-col gap-[30px]">
            {/* Title */}
            <h1 className="text-[40px] leading-[55px] font-manrope font-bold text-[#D3590B] text-center">
              Connexion
            </h1>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-[21px]">
              {/* Inputs Container */}
              <div className="flex flex-col gap-[29px]">
                <Input
                  label="Email"
                  type="email"
                  name="email"
                  placeholder="votre@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-[282px]"
                />

                <Input
                  label="Mot de passe"
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-[282px]"
                />
              </div>

              {/* Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-[249px] mx-auto mt-[8px]"
              >
                {loading ? 'Connexion...' : 'Se connecter'}
              </Button>
            </form>

            {/* Forgot password link */}
            <div className="text-center">
              <StyledLink href="#" variant="default">
                Mot de passe oublié?
              </StyledLink>
            </div>

            {/* Sign up link */}
            <div className="flex items-center justify-center gap-[10px] text-[14px] leading-[17px] font-inter">
              <span className="text-black">Pas encore de compte ?</span>
              <StyledLink href="/auth/register" variant="default">
                Créer un compte
              </StyledLink>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Background Image */}
      <div
        className="w-1/2 bg-cover bg-center"
        style={{
          backgroundImage:
            'url(/background_login.jpg)',
        }}
      />
    </div>
  );
}
