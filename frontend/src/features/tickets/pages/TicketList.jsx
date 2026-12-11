import { useEffect, useMemo, useState } from "react";
import {
  getAllTickets,
  getBusCompanyTickets,
  bulkConfirmBusCompanyTickets,
  updateTicketStatus,
  updateBusCompanyTicketStatus,
  deleteTicket,
} from "../api";
import TicketDetail from "../components/TicketDetail.jsx";
import TicketTable from "../components/TicketTable";
import "../components/ticket.css";

function TicketList({ role = "ADMIN" }) {
  const isBusCompany = role === "BUSCOMPANY";
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [selectedTicketIds, setSelectedTicketIds] = useState([]);
  const [bulkConfirming, setBulkConfirming] = useState(false);

  // Fetch danh sách vé
  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const data = isBusCompany
        ? await getBusCompanyTickets()
        : await getAllTickets();
      setTickets(Array.isArray(data) ? data : []);
      setSelectedTicketIds([]);
    } catch (err) {
      setError(err.message || "Không thể tải danh sách vé.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [isBusCompany]);

  // Tìm kiếm vé
  const filteredTickets = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    if (!search) {
      return [...tickets].sort((a, b) =>
        isBusCompany
          ? Number(b.status === "RESERVED") - Number(a.status === "RESERVED")
          : 0,
      );
    }

    return tickets.filter((ticket) =>
      [
        ticket.ticketCode,
        ticket.bookingCode,
        ticket.passengerName,
        ticket.seatNumber,
      ].some((value) =>
        String(value || "").toLowerCase().includes(search)
      )
    ).sort((a, b) =>
      isBusCompany
        ? Number(b.status === "RESERVED") - Number(a.status === "RESERVED")
        : 0,
    );
  }, [tickets, keyword, isBusCompany]);

  // Cập nhật trạng thái vé
  const handleStatusChange = async (ticket, newStatus) => {
    if (ticket.status === newStatus) return;

    try {
      const updateStatus = isBusCompany
        ? updateBusCompanyTicketStatus
        : updateTicketStatus;
      const updatedTicket = await updateStatus(
        ticket.id,
        newStatus
      );

      setTickets((prev) =>
        prev.map((item) =>
          item.id === ticket.id
            ? { ...item, ...updatedTicket }
            : item
        )
      );
      setSelectedTicketIds((prev) => prev.filter((id) => id !== ticket.id));

      window.alert("Cập nhật trạng thái vé thành công!");
    } catch (err) {
      window.alert(
        err.message || "Không thể cập nhật trạng thái vé."
      );
    }
  };

  const toggleTicketSelection = (ticketId) => {
    setSelectedTicketIds((prev) => prev.includes(ticketId)
      ? prev.filter((id) => id !== ticketId)
      : [...prev, ticketId]);
  };

  const toggleAllReserved = (checked, reservedTickets) => {
    const visibleIds = reservedTickets.map((ticket) => ticket.id);
    setSelectedTicketIds((prev) => checked
      ? [...new Set([...prev, ...visibleIds])]
      : prev.filter((id) => !visibleIds.includes(id)));
  };

  const handleBulkConfirm = async () => {
    if (selectedTicketIds.length === 0 || bulkConfirming) return;
    if (!window.confirm(`Xác nhận ${selectedTicketIds.length} vé đã chọn?`)) return;

    setBulkConfirming(true);
    try {
      const updatedTickets = await bulkConfirmBusCompanyTickets(selectedTicketIds);
      const updatedById = new Map(updatedTickets.map((ticket) => [ticket.id, ticket]));
      setTickets((prev) => prev.map((ticket) => updatedById.get(ticket.id) || ticket));
      setSelectedTicketIds([]);
      window.alert(`Đã xác nhận ${updatedTickets.length} vé.`);
    } catch (err) {
      window.alert(err.message || "Không thể xác nhận các vé đã chọn.");
      fetchTickets();
    } finally {
      setBulkConfirming(false);
    }
  };

  // Xóa vé
  const handleDelete = async (ticket) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa vé ${ticket.ticketCode}?`
    );

    if (!confirmed) return;

    try {
      await deleteTicket(ticket.id);

      setTickets((prev) =>
        prev.filter((item) => item.id !== ticket.id)
      );

      window.alert("Xóa vé thành công!");
    } catch (err) {
      window.alert(err.message || "Không thể xóa vé.");
    }
  };

  // Xem chi tiết
  const handleView = (ticket) => {
    setSelectedTicket(ticket);
  };

  return (
    <div className="ticket-page">
      <div className="ticket-page-header">
        <div>
          <h1>{isBusCompany ? "Vé nhà xe" : "Quản lý vé"}</h1>
          <p>{isBusCompany
            ? "Vé đã đặt đang chờ xác nhận được hiển thị đầu danh sách."
            : "Quản lý thông tin và trạng thái vé xe."}</p>
        </div>
      </div>

      <div className="ticket-toolbar">
        <input
          type="text"
          placeholder="Tìm mã vé, booking, hành khách, số ghế..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />

        <button
          className="ticket-refresh-btn"
          onClick={fetchTickets}
          disabled={loading}
        >
          Làm mới
        </button>
      </div>

      <div className="ticket-content">
        {loading ? (
          <div className="ticket-message">
            Đang tải danh sách vé...
          </div>
        ) : error ? (
          <div className="ticket-error">
            <p>{error}</p>
            <button onClick={fetchTickets}>
              Thử lại
            </button>
          </div>
        ) : (
          <>
            <div className="ticket-result-count">
              Hiển thị {filteredTickets.length} / {tickets.length} vé
            </div>

            {isBusCompany && selectedTicketIds.length > 0 && (
              <div className="ticket-bulk-actions">
                <span>Đã chọn {selectedTicketIds.length} vé chờ xác nhận</span>
                <button
                  type="button"
                  onClick={handleBulkConfirm}
                  disabled={bulkConfirming}
                >
                  {bulkConfirming ? "Đang xác nhận..." : "Xác nhận vé đã chọn"}
                </button>
              </div>
            )}

            <TicketTable
              tickets={filteredTickets}
              onView={handleView}
              onDelete={isBusCompany ? undefined : handleDelete}
              onStatusChange={handleStatusChange}
              highlightReserved={isBusCompany}
              selectedTicketIds={selectedTicketIds}
              onToggleTicket={toggleTicketSelection}
              onToggleAllReserved={toggleAllReserved}
            />
          </>
        )}
      </div>

    {selectedTicket && (
        <TicketDetail
            ticket={selectedTicket}
            isBusCompany={isBusCompany}
            onClose={() => setSelectedTicket(null)}
        />
    )}

    </div>
  );
}

export default TicketList;
