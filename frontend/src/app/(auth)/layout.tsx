/**
 * Auth pages (login, signup) use a light theme by default.
 * .auth-light in globals.css overrides theme variables so these pages stay light.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-light h-screen overflow-y-auto overflow-x-hidden bg-neutral-50 [color-scheme:light]">
      {children}
    </div>
  );
}
