import Card from "../../components/Card";
import Text from "../../components/Text";
import Thumbnail from "../../components/Thumbnail";
import cx from "../../lib/cx";

export default function ProductCard({ product, subtitle, action, compact = false, children }) {
  return (
    <Card flush className="overflow-hidden">
      <div className={cx(compact && "flex gap-4 p-4")}>
        <Thumbnail
          src={product.image}
          alt={product.name}
          className={compact ? "h-20 w-20 rounded-card" : "h-48 w-full"}
        />
        <div className={cx("flex-1 space-y-3", !compact && "p-4")}>
          <div>
            <Text variant="title">{product.name}</Text>
            {subtitle && <Text variant="muted">{subtitle}</Text>}
          </div>
          {children}
          {action}
        </div>
      </div>
    </Card>
  );
}
