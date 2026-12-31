
import { Badge } from "@/components/ui/badge.jsx";

import { REQUEST_STATUS_CONFIG } from "../equipmentRequestUtils.js";

const EquipmentRequestStatusBadge = ({ status }) => {
    const config = REQUEST_STATUS_CONFIG[status];
    return (
        <Badge
            variant="outline" className={config?.className || ""}
        >
            {config?.label || status || "Unknown"}
        </Badge>

    );
};

export default EquipmentRequestStatusBadge;