import Swal from 'sweetalert2';

export const showErrorSwal = (title, text) => {
  Swal.fire({
    title,
    text,
    icon: 'error',
    confirmButtonText: 'OK',
    background: '#1a1a1a',
    color: '#ffffff',
  });
};

export const showSuccessSwal = (title, text) => {
  Swal.fire({
    title,
    text,
    icon: 'success',
    confirmButtonText: 'OK',
    background: '#1a1a1a',
    color: '#ffffff',
  });
};

export const showWarningSwal = (title, text) => {
  Swal.fire({
    title,
    text,
    icon: 'warning',
    confirmButtonText: 'OK',
    background: '#1a1a1a',
    color: '#ffffff',
  });
};

export const showInfoSwal = (title, text) => {
  Swal.fire({
    title,
    text,
    icon: 'info',
    confirmButtonText: 'OK',
    background: '#1a1a1a',
    color: '#ffffff',
  });
};

export const showConfirmSwal = (title, text, icon = 'warning', confirmButtonText = 'Yes', cancelButtonText = 'No') => {
  return Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    confirmButtonText,
    cancelButtonText,
    background: '#1a1a1a',
    color: '#ffffff',
  });
};