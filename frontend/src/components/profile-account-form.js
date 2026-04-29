'use client';

import { useState } from 'react';

function splitName(fullName) {
  const safeName = (fullName || '').trim();
  if (!safeName) {
    return { firstName: '', lastName: '' };
  }

  const parts = safeName.split(/\s+/);
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: parts[0] };
  }

  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}

export default function ProfileAccountForm({ user }) {
  const parsedName = splitName(user?.name);

  const [lastName, setLastName] = useState(parsedName.lastName);
  const [firstName, setFirstName] = useState(parsedName.firstName);
  const [email, setEmail] = useState(user?.email || '');
  const [password] = useState('••••••••••••');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!lastName.trim() || !firstName.trim()) {
      setError('Le nom et le prénom sont requis.');
      return;
    }

    if (!email.trim()) {
      setError('L\'email est requis.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: `${firstName.trim()} ${lastName.trim()}`.trim(),
          email: email.trim(),
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        setError(payload?.message || 'Erreur lors de la mise a jour du profil.');
        return;
      }

      setSuccess(payload?.message || 'Informations mises a jour avec succes.');
    } catch {
      setError('Erreur reseau lors de la mise a jour du profil.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-[40px]">
      <div className="flex w-full flex-col gap-[24px]">
        <div className="flex w-full flex-col gap-[7px]">
          <label className="text-[14px] leading-[17px] font-inter font-normal text-black">Nom</label>
          <input
            type="text"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            className="h-[53px] w-full rounded-[4px] border border-[#E5E7EB] bg-white px-[17px] py-[19px] text-[12px] leading-[15px] font-inter text-[#6B7280] outline-none focus:border-[#D3590B] focus:ring-1 focus:ring-[#D3590B]"
          />
        </div>

        <div className="flex w-full flex-col gap-[7px]">
          <label className="text-[14px] leading-[17px] font-inter font-normal text-black">Prénom</label>
          <input
            type="text"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            className="h-[53px] w-full rounded-[4px] border border-[#E5E7EB] bg-white px-[17px] py-[19px] text-[12px] leading-[15px] font-inter text-[#6B7280] outline-none focus:border-[#D3590B] focus:ring-1 focus:ring-[#D3590B]"
          />
        </div>

        <div className="flex w-full flex-col gap-[7px]">
          <label className="text-[14px] leading-[17px] font-inter font-normal text-black">Email</label>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-[53px] w-full rounded-[4px] border border-[#E5E7EB] bg-white px-[17px] py-[19px] text-[12px] leading-[15px] font-inter text-[#6B7280] outline-none focus:border-[#D3590B] focus:ring-1 focus:ring-[#D3590B]"
          />
        </div>

        <div className="flex w-full flex-col gap-[7px]">
          <label className="text-[14px] leading-[17px] font-inter font-normal text-black">Mot de passe</label>
          <input
            type="password"
            value={password}
            readOnly
            className="h-[53px] w-full rounded-[4px] border border-[#E5E7EB] bg-white px-[17px] py-[19px] text-[12px] leading-[15px] font-inter text-[#6B7280] outline-none"
          />
        </div>
      </div>

      <div className="flex w-full flex-col gap-3">
        <button
          type="submit"
          disabled={loading}
          className="h-[50px] w-[242px] rounded-[10px] bg-[#1F1F1F] px-[74px] py-[13px] text-center text-[16px] leading-[19px] font-inter font-normal text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Mise a jour...' : 'Modifier les informations'}
        </button>

        {error ? <p className="text-[13px] font-inter text-[#EF4444]">{error}</p> : null}
        {success ? <p className="text-[13px] font-inter text-[#1F1F1F]">{success}</p> : null}
      </div>
    </form>
  );
}
