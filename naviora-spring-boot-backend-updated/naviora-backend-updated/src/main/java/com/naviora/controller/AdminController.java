package com.naviora.controller;
import java.util.*;
import com.naviora.domain.UserAccount;
import com.naviora.repository.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.web.server.ResponseStatusException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
@RestController @RequestMapping("/api/admin")
public class AdminController {
 private final UserAccountRepository users;private final CommunityPostRepository posts;private final TravelListingRepository listings;private final ItineraryRepository itineraries;private final DestinationRepository destinations;private final GuideBookingRepository bookings;
 public AdminController(UserAccountRepository u,CommunityPostRepository p,TravelListingRepository l,ItineraryRepository i,DestinationRepository d,GuideBookingRepository b){users=u;posts=p;listings=l;itineraries=i;destinations=d;bookings=b;}
 public record UserView(UUID id,String fullName,String email,String role,boolean active){}
 public record UserEdit(@Pattern(regexp="USER|GUIDE|ADMIN") String role,@NotNull Boolean active){}
 private UserView view(UserAccount u){return new UserView(u.getId(),u.getFullName(),u.getEmail(),u.getRole(),u.isActive());}
 public record DestinationInput(@NotBlank @Size(max=120) String name,@NotBlank @Size(max=120) String country,@NotNull @DecimalMin("0") java.math.BigDecimal budgetFrom,@NotBlank @Size(max=80) String bestTime,@NotBlank @Size(max=60) String tag,@Size(max=1000) String imageUrl) {}
 @PostMapping("/destinations") public ResponseEntity<com.naviora.dto.DestinationResponse> createDestination(@Valid @RequestBody DestinationInput b){return ResponseEntity.status(201).body(saveDestination(new com.naviora.domain.Destination(),b));}
 @PutMapping("/destinations/{id}") public com.naviora.dto.DestinationResponse editDestination(@PathVariable String id,@Valid @RequestBody DestinationInput b){return saveDestination(destinations.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND)),b);}
 @DeleteMapping("/destinations/{id}") public ResponseEntity<Void> deleteDestination(@PathVariable String id){destinations.deleteById(id);return ResponseEntity.noContent().build();}
 private com.naviora.dto.DestinationResponse saveDestination(com.naviora.domain.Destination d,DestinationInput b){if(d.getId()==null)d.setId(UUID.randomUUID().toString());if(b.imageUrl()!=null&&!b.imageUrl().isBlank()&&!b.imageUrl().startsWith("https://"))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Image links must use HTTPS.");d.setName(b.name());d.setCountry(b.country());d.setBudgetFrom(b.budgetFrom());d.setBestTime(b.bestTime());d.setTag(b.tag());d.setImageUrl(b.imageUrl());d.setRating(java.math.BigDecimal.ZERO);d.setCurrency("INR");d=destinations.save(d);return new com.naviora.dto.DestinationResponse(d.getId(),d.getName(),d.getCountry(),d.getRating(),d.getBudgetFrom(),d.getCurrency(),d.getBestTime(),d.getTag(),d.getImageUrl());}
 @GetMapping("/stats") public Map<String,Long> stats(){return Map.of("users",users.count(),"posts",posts.count(),"listings",listings.count(),"itineraries",itineraries.count(),"destinations",destinations.count(),"bookings",bookings.count());}
 @GetMapping("/users") public List<UserView> users(){return users.findAll().stream().map(this::view).toList();}
 @PutMapping("/users/{id}") public UserView edit(@PathVariable UUID id,@Valid @RequestBody UserEdit b){UserAccount u=users.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));if(b.role()!=null)u.setRole(b.role());u.setActive(b.active());return view(users.save(u));}
}
