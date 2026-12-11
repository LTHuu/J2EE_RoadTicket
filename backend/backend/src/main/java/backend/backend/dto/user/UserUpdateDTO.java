package backend.backend.dto.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserUpdateDTO {

    @NotBlank(message = "Tên người dùng không được để trống")
    private String username;

    @Pattern(regexp = "^(?:$|0[35789][0-9]{8})$", message = "Số điện thoại Việt Nam không hợp lệ")
    @Size(max = 15)
    private String phone;

    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không hợp lệ")
    private String email;

    @Pattern(regexp = "^(?:$|.{8,72})$", message = "Password must be between 8 and 72 characters")
    private String password;
}
