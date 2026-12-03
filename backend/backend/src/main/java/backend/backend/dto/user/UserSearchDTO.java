package backend.backend.dto.user;

import backend.backend.enums.AuthProvider;
import backend.backend.enums.UserRole;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserSearchDTO {
    private String searchText;
    private UserRole role;
    private Boolean emailVerified;
    private AuthProvider provider;
}
