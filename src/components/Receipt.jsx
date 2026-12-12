import PropTypes from "prop-types";
import ReceiptPreview from "./ReceiptPreview";

function Receipt({ sale, onClose }) {
  if (!sale) return null;

  return (
    <ReceiptPreview
      sale={sale}
      paymentMethod="Cash"
      onClose={onClose}
    />
  );
}

Receipt.propTypes = {
  sale: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    date: PropTypes.string.isRequired,
    total: PropTypes.number.isRequired,
    items: PropTypes.arrayOf(PropTypes.object).isRequired,
  }),
  onClose: PropTypes.func.isRequired,
};

export default Receipt;
