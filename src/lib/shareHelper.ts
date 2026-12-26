export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textArea);
    return ok;
  } catch {
    return false;
  }
}

export async function shareText(params: {
  text: string;
  title?: string;
  onCopied: () => void;
}): Promise<void> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: params.title,
        text: params.text,
      });
      return;
    } catch {
      // User dismissed or share unsupported for payload -> fall back to clipboard
    }
  }
  const ok = await copyToClipboard(params.text);
  if (ok) params.onCopied();
}

export function getFriendlyAuthError(code: string | undefined): string {
  switch (code) {
    case 'auth/user-not-found':
    case 'user-not-found':
      return 'No account found with that email.';
    case 'auth/wrong-password':
    case 'wrong-password':
    case 'auth/invalid-credential':
    case 'invalid-credential':
      return 'Incorrect email or password.';
    case 'auth/email-already-in-use':
    case 'email-already-in-use':
      return 'This email is already registered. Try signing in.';
    case 'auth/weak-password':
    case 'weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/invalid-email':
    case 'invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
    case 'too-many-requests':
      return 'Too many attempts. Please try again later.';
    case 'auth/requires-recent-login':
    case 'requires-recent-login':
      return 'Please sign out, sign back in, and try again.';
    default:
      return 'Authentication failed. Please try again.';
  }
}
