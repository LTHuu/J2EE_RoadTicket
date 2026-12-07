import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendChatMessage } from "../api.js";
import "./customer-chat-widget.css";

function formatPrice(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "Chưa có giá";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDateTime(value) {
  if (!value) return "Chưa có thời gian";
  const [date, time] = value.split("T");
  return `${time?.slice(0, 5) || ""} ${date?.split("-").reverse().join("/") || ""}`.trim();
}

export default function CustomerChatWidget() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "greeting",
      role: "assistant",
      answer:
        "Mình có thể giải đáp chính sách, hướng dẫn sử dụng và hỗ trợ tìm chuyến xe cho bạn.",
    },
  ]);
  const messagesEndRef = useRef(null);
  const nextMessageId = useRef(0);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [isSending, messages]);

  function appendMessage(nextMessage) {
    nextMessageId.current += 1;
    setMessages((current) => [
      ...current,
      { ...nextMessage, id: `chat-${nextMessageId.current}` },
    ]);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const text = message.trim();
    if (!text || isSending) return;

    appendMessage({ role: "user", answer: text });
    setMessage("");
    setIsSending(true);

    try {
      const response = await sendChatMessage(text);
      appendMessage({
        role: "assistant",
        answer: response.answer,
        trips: response.trips || [],
        sources: response.sources || [],
      });
    } catch (error) {
      appendMessage({
        role: "assistant",
        answer: error.message || "Không thể gửi tin nhắn. Vui lòng thử lại.",
        isError: true,
      });
    } finally {
      setIsSending(false);
    }
  }

  function openTripSearch(trip) {
    const params = new URLSearchParams({
      from: trip.departure || "",
      to: trip.arrival || "",
      date: trip.departureTime?.slice(0, 10) || "",
    });
    navigate(`/?${params.toString()}`);
    setIsOpen(false);
  }

  return (
    <div className="customer-chat">
      {isOpen && (
        <section
          id="customer-chat-panel"
          className="customer-chat-panel"
          role="dialog"
          aria-label="Trợ lý RoadTicket"
          aria-modal="false"
        >
          <header className="customer-chat-header">
            <div className="customer-chat-avatar" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3.5a8.5 8.5 0 0 0-7.2 13l-.9 4 4.1-.9A8.5 8.5 0 1 0 12 3.5Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M8.5 12h.01M12 12h.01M15.5 12h.01"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="customer-chat-heading">
              <strong>Trợ lý RoadTicket</strong>
              <span>Hỗ trợ chính sách và tìm chuyến</span>
            </div>
            <button
              type="button"
              className="customer-chat-close"
              aria-label="Đóng chatbot"
              onClick={() => setIsOpen(false)}
            >
              ×
            </button>
          </header>

          <div className="customer-chat-messages" role="log" aria-live="polite">
            {messages.map((chatMessage) => (
              <div
                className={`customer-chat-message is-${chatMessage.role}${chatMessage.isError ? " is-error" : ""}`}
                key={chatMessage.id}
              >
                <div className="customer-chat-bubble">{chatMessage.answer}</div>
                {chatMessage.sources?.length > 0 && (
                  <small className="customer-chat-sources">
                    Tham khảo: {chatMessage.sources.join(", ")}
                  </small>
                )}
                {chatMessage.trips?.length > 0 && (
                  <div className="customer-chat-trip-list">
                    {chatMessage.trips.map((trip) => (
                      <article
                        className="customer-chat-trip"
                        key={trip.tripId}
                      >
                        <strong>
                          {trip.departure} <span aria-hidden="true">→</span>{" "}
                          {trip.arrival}
                        </strong>
                        <span>{formatDateTime(trip.departureTime)}</span>
                        <span>
                          {trip.company} · {trip.vehicle}
                        </span>
                        <span>
                          {formatPrice(trip.price)} · còn {trip.availableSeats}{" "}
                          chỗ
                        </span>
                        <button
                          type="button"
                          onClick={() => openTripSearch(trip)}
                        >
                          Xem chuyến
                        </button>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isSending && (
              <div
                className="customer-chat-message is-assistant"
                aria-label="Đang chờ trợ lý trả lời"
              >
                <div className="customer-chat-bubble customer-chat-loading">
                  Đang tìm câu trả lời...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="customer-chat-composer" onSubmit={handleSubmit}>
            <label className="customer-chat-sr-only" htmlFor="customer-chat-input">
              Tin nhắn
            </label>
            <input
              id="customer-chat-input"
              type="text"
              placeholder="Hỏi về chính sách hoặc chuyến xe..."
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={2000}
              disabled={isSending}
            />
            <button
              type="submit"
              aria-label="Gửi tin nhắn"
              disabled={isSending || !message.trim()}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="m21 3-7.2 18-3.9-7.9L2 9.2 21 3Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.9 13.1 15 8"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`customer-chat-launcher ${isOpen ? "is-open" : ""}`}
        aria-label={isOpen ? "Đóng chatbot" : "Mở chatbot"}
        aria-expanded={isOpen}
        aria-controls="customer-chat-panel"
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? (
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="m6 6 12 12M18 6 6 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 3.5a8.5 8.5 0 0 0-7.2 13l-.9 4 4.1-.9A8.5 8.5 0 1 0 12 3.5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M8.5 12h.01M12 12h.01M15.5 12h.01"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>
    </div>
  );
}
