export interface CheckoutForm {
  customerName: string;
  customerPhone: string;
}

export interface CheckoutErrors {
  customerName?: string;
  customerPhone?: string;
}

export function validateCheckout(form: CheckoutForm): CheckoutErrors {
  const errors: CheckoutErrors = {};

  if (!form.customerName.trim()) {
    errors.customerName = 'Name is required';
  }

  if (!form.customerPhone.trim()) {
    errors.customerPhone = 'Phone is required';
  }

  return errors;
}

export function isValidCheckout(form: CheckoutForm): boolean {
  return Object.keys(validateCheckout(form)).length === 0;
}
