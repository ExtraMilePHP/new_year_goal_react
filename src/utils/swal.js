import SwalBase from 'sweetalert2';
// The theme's button (pill artwork from --bg-btn), so popup buttons match the page buttons.
import '../components/ui/ui.css';

/** Popups that match the app theme: navy text, light-blue card, pill button from --bg-btn. */
const themed = SwalBase.mixin({
  buttonsStyling: false,
  backdrop: 'rgba(31, 90, 180, 0.45)',
  confirmButtonText: 'OK',
  customClass: {
    popup: 'ny-swal-popup',
    title: 'ny-swal-title',
    htmlContainer: 'ny-swal-text',
    actions: 'ny-swal-actions',
    confirmButton: 'ng-btn ny-swal-btn',
    cancelButton: 'ng-btn ny-swal-btn',
  },
});

const ICON_COLORS = {
  success: '#2e9e6a',
  error: '#d64545',
  warning: '#e8922e',
  info: '#2f80ed',
  question: '#0b1b45',
};

/** Same call shape as sweetalert2's Swal.fire, so existing callers only change their import. */
const Swal = {
  fire: (options = {}) =>
    themed.fire({ ...options, iconColor: ICON_COLORS[options.icon] || ICON_COLORS.info }),
};

export default Swal;
