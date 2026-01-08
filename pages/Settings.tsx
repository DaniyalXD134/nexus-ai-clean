import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from "../context/AuthContext";
import { useNavigate } from 'react-router-dom';
import { User as UserIcon, Shield, CreditCard, Bell, X, Camera } from 'lucide-react';

// ... imports
import { authService } from '../services/authService';

export const Settings: React.FC = () => {
   const { user } = useAuth();
   const navigate = useNavigate();
   const [isEditing, setIsEditing] = useState(false);
   const [show2FASetup, setShow2FASetup] = useState(false);
   const [qrCode, setQrCode] = useState('');
   const [twoFactorCode, setTwoFactorCode] = useState('');
   const [secret, setSecret] = useState('');
   const [formData, setFormData] = useState({
      name: user?.name || '',
      email: user?.email || '',
      password: ''
   });

   const handleSave = async () => {
      // ... existing save logic
      const updates: any = {
         name: formData.name,
         email: formData.email
      };
      if (formData.password) {
         updates.password = formData.password;
      }

      // await updateProfile(updates);
      // alert("Profile update temporarily disabled in this context version");
      if (formData.password) {
         // alert("Profile and password updated successfully!");
         setFormData(prev => ({ ...prev, password: '' }));
      }
      setIsEditing(false);
   };

   const start2FASetup = async () => {
      if (!user) return;
      try {
         const response = await fetch('/api/auth/2fa/setup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.id }) // Should be handled by token in real app
         });
         const data = await response.json();
         if (data.success) {
            setQrCode(data.qrCode);
            setSecret(data.secret);
            setShow2FASetup(true);
         }
      } catch (e) {
         console.error(e);
         alert("Failed to start 2FA setup");
      }
   };

   const verify2FA = async () => {
      if (!user) return;
      try {
         const response = await fetch('/api/auth/2fa/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.id, token: twoFactorCode })
         });
         const data = await response.json();
         if (data.success) {
            alert("2FA Enabled Successfully!");
            setShow2FASetup(false);
            // Force reload user to get updated 2FA status
            window.location.reload();
         } else {
            alert("Invalid Code");
         }
      } catch (e) {
         console.error(e);
         alert("Verification failed");
      }
   };

   return (
      <div className="max-w-4xl mx-auto space-y-6 relative">
         <h1 className="text-2xl font-bold mb-6">Account Settings</h1>

         {show2FASetup && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
               <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
                  <button onClick={() => setShow2FASetup(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white"><X size={20} /></button>
                  <h2 className="text-xl font-bold mb-4">Setup 2FA</h2>
                  <div className="flex flex-col items-center space-y-4">
                     <img src={qrCode} alt="2FA QR Code" className="bg-white p-2 rounded-lg" />
                     <p className="text-sm text-slate-400 text-center">Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)</p>
                     <input
                        type="text"
                        placeholder="Enter 6-digit code"
                        value={twoFactorCode}
                        onChange={e => setTwoFactorCode(e.target.value)}
                        className="bg-slate-950 border border-white/10 rounded px-4 py-2 w-full text-center tracking-widest text-lg"
                     />
                     <Button onClick={verify2FA} disabled={twoFactorCode.length !== 6}>Verify & Enable</Button>
                  </div>
               </div>
            </div>
         )}

         {isEditing && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
               <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-md p-6 relative shadow-2xl animate-fade-in">
                  <button
                     onClick={() => setIsEditing(false)}
                     className="absolute top-4 right-4 text-slate-400 hover:text-white"
                  >
                     <X size={20} />
                  </button>

                  <h2 className="text-xl font-bold mb-6">Edit Profile</h2>

                  <div className="space-y-4">
                     <div className="flex justify-center mb-6">
                        <div className="relative">
                           <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-3xl font-bold shadow-lg border-4 border-slate-900">
                              {user?.avatar?.includes('http') ? (
                                 <img src={user.avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                              ) : (
                                 user?.name.charAt(0)
                              )}
                           </div>
                           <button className="absolute bottom-0 right-0 p-2 bg-slate-800 rounded-full border border-white/10 hover:bg-slate-700 transition-colors">
                              <Camera size={14} />
                           </button>
                        </div>
                     </div>

                     <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">Full Name</label>
                        <input
                           type="text"
                           value={formData.name}
                           onChange={e => setFormData({ ...formData, name: e.target.value })}
                           className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-primary transition-colors"
                        />
                     </div>
                     <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">Email Address</label>
                        <input
                           type="email"
                           value={formData.email}
                           onChange={e => setFormData({ ...formData, email: e.target.value })}
                           className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-primary transition-colors"
                        />
                     </div>
                     <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">New Password (Optional)</label>
                        <input
                           type="password"
                           onChange={e => setFormData({ ...formData, password: e.target.value })}
                           placeholder="••••••••"
                           className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-primary transition-colors"
                        />
                     </div>

                     <div className="pt-4 flex gap-3">
                        <Button variant="secondary" className="flex-1" onClick={() => setIsEditing(false)}>Cancel</Button>
                        <Button className="flex-1" onClick={handleSave}>Save Changes</Button>
                     </div>
                  </div>
               </div>
            </div>
         )}

         <div className="grid gap-6">
            {/* Profile */}
            <Card>
               <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-xl font-bold shadow-lg overflow-hidden">
                     {user?.avatar?.includes('http') ? (
                        <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                     ) : (
                        user?.name.charAt(0)
                     )}
                  </div>
                  <div>
                     <h2 className="text-xl font-bold">{user?.name}</h2>
                     <p className="text-slate-400">{user?.email}</p>
                     <p className="text-xs text-slate-500 capitalize">{user?.role || 'User'}</p>
                  </div>
                  <Button variant="outline" size="sm" className="ml-auto" onClick={() => setIsEditing(true)}>Edit Profile</Button>
               </div>
            </Card>

            {/* Security Section with 2FA */}
            <Card>
               <div className="flex items-center gap-3 mb-4">
                  <Shield className="text-green-500" />
                  <h3 className="text-lg font-bold">Security</h3>
               </div>
               <div className="flex justify-between items-center p-4 bg-slate-950/50 rounded-lg border border-white/5">
                  <div>
                     <p className="font-medium">Two-Factor Authentication</p>
                     <p className="text-sm text-slate-500">Add an extra layer of security to your account.</p>
                  </div>
                  {user?.twoFactorEnabled ? (
                     <span className="text-green-500 font-bold px-4 py-2 bg-green-500/10 rounded">Enabled</span>
                  ) : (
                     <Button variant="secondary" size="sm" onClick={start2FASetup}>Enable 2FA</Button>
                  )}
               </div>
            </Card>

            {/* Plan */}
            <Card>
               <div className="flex items-center gap-3 mb-4">
                  <CreditCard className="text-primary" />
                  <h3 className="text-lg font-bold">Subscription</h3>
               </div>
               <div className="flex justify-between items-center p-4 bg-slate-950/50 rounded-lg border border-white/5">
                  <div>
                     <p className="font-medium">Current Plan: <span className="text-primary font-bold uppercase">{user?.plan}</span></p>
                     <p className="text-sm text-slate-500">Renews on Oct 24, 2024</p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => navigate('/')}>Upgrade Plan</Button>
               </div>
            </Card>

            {/* Preferences */}
            <Card>
               <div className="flex items-center gap-3 mb-4">
                  <Bell className="text-secondary" />
                  <h3 className="text-lg font-bold">Notifications</h3>
               </div>
               <div className="space-y-4">
                  <div className="flex items-center justify-between">
                     <span className="text-slate-300">Email Updates</span>
                     <div className="w-10 h-5 bg-primary rounded-full relative cursor-pointer">
                        <div className="w-3 h-3 bg-white rounded-full absolute top-1 right-1" />
                     </div>
                  </div>
                  <div className="flex items-center justify-between">
                     <span className="text-slate-300">Marketing</span>
                     <div className="w-10 h-5 bg-slate-700 rounded-full relative cursor-pointer">
                        <div className="w-3 h-3 bg-white rounded-full absolute top-1 left-1" />
                     </div>
                  </div>
               </div>
            </Card>

            <div className="flex justify-end pt-4">
               <Button variant="ghost" className="text-red-500 hover:bg-red-500/10 hover:text-red-400">Delete Account</Button>
            </div>
         </div>
      </div>
   );
};