import { toast } from 'sonner';

function loadRazorpay() {
    return new Promise((resolve) => {
        if (window.Razorpay) {
            resolve(true);
            return;
        }
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
}

export async function openRazorpay({ hotel, total, onSuccess }) {
    const loaded = await loadRazorpay();
    if (!loaded) {
        toast.error('Payment gateway failed to load. Please try again.');
        return;
    }

    const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!key) {
        await onSuccess?.();
        return;
    }

    const options = {
        key,
        amount: Math.round(total * 100),
        currency: 'INR',
        name: 'VayGo Travels',
        description: `Stay at ${hotel.name}`,
        prefill: {},
        theme: { color: '#0d9488' },
        handler: async () => {
            await onSuccess?.();
        },
        modal: {
            ondismiss: () => toast.info('Payment cancelled. Booking remains pending.'),
        },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
}
