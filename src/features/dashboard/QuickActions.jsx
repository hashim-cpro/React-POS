import { PlusIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import Toolbar from "../../components/Toolbar";

export default function QuickActions() {
  return (
    <Toolbar>
      <Button as={Link} to="/sales" variant="primary" icon={PlusIcon} shortcut={shortcuts.newSale}>
        New sale
      </Button>
      <Button as={Link} to="/purchases">
        Add purchase
      </Button>
      <Button as={Link} to="/expenses">
        Add expense
      </Button>
    </Toolbar>
  );
}
