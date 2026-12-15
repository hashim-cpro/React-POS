import Dialog from "../../components/Dialog";
import Drawer from "../../components/Drawer";
import ProductFormFields from "./ProductFormFields";
import useProductForm from "./useProductForm";

export default function ProductDrawer({ product, focus, inline = false, onClose }) {
  const form = useProductForm(product, onClose);
  const Container = inline ? Drawer : Dialog;
  return (
    <Container
      title={product ? product.name : "New product"}
      description={product?.sku}
      placement="side"
      size="md"
      onClose={onClose}
      onSubmit={form.submit}
      submitLabel={product ? "Save product" : "Add product"}
      className={inline ? "h-full" : undefined}
    >
      <ProductFormFields product={product} form={form} focus={focus} />
    </Container>
  );
}
