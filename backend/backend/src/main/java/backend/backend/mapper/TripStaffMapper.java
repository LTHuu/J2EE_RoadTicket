package backend.backend.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import backend.backend.dto.tripstaff.TripStaffCreateDTO;
import backend.backend.dto.tripstaff.TripStaffDTO;
import backend.backend.dto.tripstaff.TripStaffUpdateDTO;
import backend.backend.entity.TripStaff;

@Mapper(componentModel = "spring")
public interface TripStaffMapper {
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "trip", ignore = true)
    @Mapping(target = "staff", ignore = true)
    TripStaff toEntity(TripStaffCreateDTO dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "trip", ignore = true)
    @Mapping(target = "staff", ignore = true)
    void updateEntity(TripStaffUpdateDTO dto, @MappingTarget TripStaff tripStaff);

    @Mapping(source = "trip.id", target = "tripId")
    @Mapping(source = "staff.id", target = "userCompanyId")
    @Mapping(source = "staff.user.id", target = "userId")
    @Mapping(source = "staff.user.username", target = "username")
    @Mapping(source = "staff.busCompany.id", target = "companyId")
    @Mapping(source = "staff.busCompany.name", target = "companyName")
    TripStaffDTO toDTO(TripStaff tripStaff);
}
