package backend.backend.dto.company;

import java.math.BigDecimal;

public class SeatSlotDTO {
    private Long seatId;
    private String seatNumber;
    private Integer floor;
    private String status; // "AVAILABLE", "CONFIRMED", "RESERVED"
    private Long ticketId;
    private String ticketCode;
    private String bookingCode;
    private String passengerName;
    private String passengerPhone;
    private String pickupLocation;
    private String dropoffLocation;
    private BigDecimal price;

    public SeatSlotDTO() {
    }

    public SeatSlotDTO(Long seatId, String seatNumber, Integer floor, String status,
            Long ticketId, String ticketCode, String bookingCode,
            String passengerName, String passengerPhone,
            String pickupLocation, String dropoffLocation, BigDecimal price) {
        this.seatId = seatId;
        this.seatNumber = seatNumber;
        this.floor = floor;
        this.status = status;
        this.ticketId = ticketId;
        this.ticketCode = ticketCode;
        this.bookingCode = bookingCode;
        this.passengerName = passengerName;
        this.passengerPhone = passengerPhone;
        this.pickupLocation = pickupLocation;
        this.dropoffLocation = dropoffLocation;
        this.price = price;
    }

    public Long getSeatId() {
        return seatId;
    }

    public void setSeatId(Long seatId) {
        this.seatId = seatId;
    }

    public String getSeatNumber() {
        return seatNumber;
    }

    public void setSeatNumber(String seatNumber) {
        this.seatNumber = seatNumber;
    }

    public Integer getFloor() {
        return floor;
    }

    public void setFloor(Integer floor) {
        this.floor = floor;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Long getTicketId() {
        return ticketId;
    }

    public void setTicketId(Long ticketId) {
        this.ticketId = ticketId;
    }

    public String getTicketCode() {
        return ticketCode;
    }

    public void setTicketCode(String ticketCode) {
        this.ticketCode = ticketCode;
    }

    public String getBookingCode() {
        return bookingCode;
    }

    public void setBookingCode(String bookingCode) {
        this.bookingCode = bookingCode;
    }

    public String getPassengerName() {
        return passengerName;
    }

    public void setPassengerName(String passengerName) {
        this.passengerName = passengerName;
    }

    public String getPassengerPhone() {
        return passengerPhone;
    }

    public void setPassengerPhone(String passengerPhone) {
        this.passengerPhone = passengerPhone;
    }

    public String getPickupLocation() {
        return pickupLocation;
    }

    public void setPickupLocation(String pickupLocation) {
        this.pickupLocation = pickupLocation;
    }

    public String getDropoffLocation() {
        return dropoffLocation;
    }

    public void setDropoffLocation(String dropoffLocation) {
        this.dropoffLocation = dropoffLocation;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }
}