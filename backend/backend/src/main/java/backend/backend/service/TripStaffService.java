package backend.backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import backend.backend.dto.tripstaff.TripStaffCreateDTO;
import backend.backend.dto.tripstaff.TripStaffDTO;
import backend.backend.dto.tripstaff.TripStaffUpdateDTO;
import backend.backend.entity.TripInfo;
import backend.backend.entity.TripStaff;
import backend.backend.entity.User_BusCom;
import backend.backend.mapper.TripStaffMapper;
import backend.backend.repository.TripInfoRepository;
import backend.backend.repository.TripStaffRepository;
import backend.backend.repository.UserCompanyRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class TripStaffService {
    private final TripStaffRepository tripStaffRepository;
    private final TripInfoRepository tripInfoRepository;
    private final UserCompanyRepository userCompanyRepository;
    private final TripStaffMapper tripStaffMapper;

    @Transactional(readOnly = true)
    public List<TripStaffDTO> getAllTripStaff() {
        return tripStaffRepository.findAll()
                .stream()
                .map(tripStaffMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public TripStaffDTO getTripStaffById(Long id) {
        return tripStaffMapper.toDTO(findTripStaff(id));
    }

    @Transactional(readOnly = true)
    public List<TripStaffDTO> getTripStaffByTripId(Long tripId) {
        return tripStaffRepository.findAllByTrip_Id(tripId)
                .stream()
                .map(tripStaffMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TripStaffDTO> getTripStaffByUserCompanyId(Long userCompanyId) {
        return tripStaffRepository.findAllByStaff_Id(userCompanyId)
                .stream()
                .map(tripStaffMapper::toDTO)
                .toList();
    }

    public TripStaffDTO createTripStaff(TripStaffCreateDTO dto) {
        TripInfo trip = findTrip(dto.getTripId());
        User_BusCom staff = findUserCompany(dto.getUserCompanyId());
        ensureAssignmentIsUnique(dto.getTripId(), dto.getUserCompanyId(), null);

        TripStaff tripStaff = tripStaffMapper.toEntity(dto);
        tripStaff.setTrip(trip);
        tripStaff.setStaff(staff);
        return tripStaffMapper.toDTO(tripStaffRepository.save(tripStaff));
    }

    public TripStaffDTO updateTripStaff(Long id, TripStaffUpdateDTO dto) {
        TripStaff tripStaff = findTripStaff(id);
        TripInfo trip = findTrip(dto.getTripId());
        User_BusCom staff = findUserCompany(dto.getUserCompanyId());
        ensureAssignmentIsUnique(dto.getTripId(), dto.getUserCompanyId(), id);

        tripStaffMapper.updateEntity(dto, tripStaff);
        tripStaff.setTrip(trip);
        tripStaff.setStaff(staff);
        return tripStaffMapper.toDTO(tripStaffRepository.save(tripStaff));
    }

    public void deleteTripStaff(Long id) {
        tripStaffRepository.delete(findTripStaff(id));
    }

    private TripStaff findTripStaff(Long id) {
        return tripStaffRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trip staff assignment not found"));
    }

    private TripInfo findTrip(Long id) {
        return tripInfoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trip not found"));
    }

    private User_BusCom findUserCompany(Long id) {
        return userCompanyRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User company not found"));
    }

    private void ensureAssignmentIsUnique(Long tripId, Long userCompanyId, Long currentId) {
        boolean exists = currentId == null
                ? tripStaffRepository.existsByTrip_IdAndStaff_Id(tripId, userCompanyId)
                : tripStaffRepository.existsByTrip_IdAndStaff_IdAndIdNot(tripId, userCompanyId, currentId);
        if (exists) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Staff is already assigned to this trip");
        }
    }
}
