package backend.backend.dto.buscompany;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import java.time.Year;

@Getter
@Setter
public class BusCompanyProfileUpdateDTO {
    @NotBlank(message = "Tên nhà xe không được để trống")
    @Size(max = 120, message = "Tên nhà xe không được vượt quá 120 ký tự")
    private String name;

    @Size(max = 5000)
    private String description;

    @Size(max = 32)
    private String hotline;

    @Email(message = "Email không hợp lệ")
    @Size(max = 255)
    private String email;

    @Size(max = 1000)
    private String address;

    @Size(max = 500)
    @Pattern(regexp = "^(|https?://[^\\s]+|/(?!/)[^\\s]*)$", message = "Logo phải là URL http(s) hoặc đường dẫn nội bộ")
    private String logoUrl;

    @Size(max = 500)
    @Pattern(regexp = "^(|https?://[^\\s]+|/(?!/)[^\\s]*)$", message = "Ảnh bìa phải là URL http(s) hoặc đường dẫn nội bộ")
    private String coverUrl;

    @Size(max = 255)
    private String legalName;

    @Pattern(regexp = "^(|\\d{4})$", message = "Năm thành lập phải gồm 4 chữ số")
    private String foundedYear;

    @AssertTrue(message = "Năm thành lập không được ở tương lai")
    public boolean isFoundedYearNotInFuture() {
        if (foundedYear == null || foundedYear.isBlank()) {
            return true;
        }
        return foundedYear.matches("\\d{4}")
                && Integer.parseInt(foundedYear) <= Year.now().getValue();
    }

    @Size(max = 2000)
    private String fleetTypes;

    @Size(max = 2000)
    private String mainCorridors;

    @Size(max = 2000)
    private String amenities;

    @Size(max = 5000)
    private String shuttlePolicy;

    @Size(max = 5000)
    private String cancellationPolicy;

    @Size(max = 5000)
    private String luggagePolicy;
}
