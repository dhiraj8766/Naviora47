package com.naviora;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import java.util.UUID;
import com.naviora.domain.UserAccount;
import com.naviora.repository.UserAccountRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApiIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired UserAccountRepository users;

    private MockHttpSession register(String name, String email) throws Exception {
        MvcResult result = mvc.perform(post("/api/auth/register").with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"fullName\":\"" + name + "\",\"email\":\"" + email + "\",\"password\":\"safe-password-123\"}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.passwordHash").doesNotExist()).andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }

    @Test
    void registerLogoutAndLoginAgainWithOriginalPassword() throws Exception {
        String email = "traveler-" + UUID.randomUUID() + "@example.test";
        MockHttpSession session = register("Traveler", email);
        mvc.perform(get("/api/auth/me").session(session)).andExpect(status().isOk());
        mvc.perform(post("/api/auth/logout").with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(session)).andExpect(status().isNoContent());
        mvc.perform(get("/api/expenses")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email.toUpperCase() + "\",\"password\":\"safe-password-123\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.email").value(email));
        mvc.perform(post("/api/auth/login").with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"wrong-password\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void itineraryCanBeSavedEditedAndDeletedOnlyByOwner() throws Exception {
        MockHttpSession owner = register("Owner", "owner-" + UUID.randomUUID() + "@example.test");
        MockHttpSession other = register("Other", "other-" + UUID.randomUUID() + "@example.test");
        MvcResult created = mvc.perform(post("/api/itineraries").with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(owner).contentType(MediaType.APPLICATION_JSON)
                .content("{\"destination\":\"Kyoto\",\"days\":2,\"budget\":\"INR 30000\",\"travelers\":2,\"interests\":[\"Food\"]}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.itinerary", containsString("AI unavailable"))).andReturn();
        String id = json.readTree(created.getResponse().getContentAsString()).path("id").asText();
        mvc.perform(get("/api/itineraries/" + id).session(other)).andExpect(status().isNotFound());
        mvc.perform(put("/api/itineraries/" + id).with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(owner).contentType(MediaType.APPLICATION_JSON).content("{\"itinerary\":\"Edited plan\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.itinerary").value("Edited plan"));
        mvc.perform(delete("/api/itineraries/" + id).with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(other)).andExpect(status().isNotFound());
        mvc.perform(delete("/api/itineraries/" + id).with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(owner)).andExpect(status().isNoContent());
    }

    @Test
    void communityPostsEnforceOwnershipAndPersistInteractions() throws Exception {
        MockHttpSession owner = register("Author", "author-" + UUID.randomUUID() + "@example.test");
        MockHttpSession other = register("Reader", "reader-" + UUID.randomUUID() + "@example.test");
        MvcResult created = mvc.perform(post("/api/community").with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(owner).contentType(MediaType.APPLICATION_JSON)
                .content("{\"content\":\"Morning in Srinagar\",\"location\":\"Kashmir\"}")).andExpect(status().isCreated()).andReturn();
        String id = json.readTree(created.getResponse().getContentAsString()).path("id").asText();
        mvc.perform(put("/api/community/" + id).with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(other).contentType(MediaType.APPLICATION_JSON).content("{\"content\":\"Hijack\"}")).andExpect(status().isForbidden());
        mvc.perform(post("/api/community/" + id + "/like").with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(other)).andExpect(status().isOk()).andExpect(jsonPath("$.likeCount").value(1));
        mvc.perform(post("/api/community/" + id + "/comments").with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(other).contentType(MediaType.APPLICATION_JSON).content("{\"content\":\"Lovely\"}"))
                .andExpect(jsonPath("$.comments", hasSize(1)));
        mvc.perform(delete("/api/community/" + id).with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(owner)).andExpect(status().isNoContent());
    }

    @Test
    void adminEndpointsRejectOrdinaryUsersAndAllowAdmins() throws Exception {
        String email = "admin-" + UUID.randomUUID() + "@example.test";
        MockHttpSession userSession = register("Admin Candidate", email);
        mvc.perform(get("/api/admin/stats").session(userSession)).andExpect(status().isForbidden());
        UserAccount account = users.findByEmailIgnoreCase(email).orElseThrow();
        account.setRole("ADMIN"); users.save(account);
        MvcResult login = mvc.perform(post("/api/auth/login").with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"safe-password-123\"}")).andReturn();
        MockHttpSession admin = (MockHttpSession) login.getRequest().getSession(false);
        mvc.perform(post("/api/admin/listings").with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(admin).contentType(MediaType.APPLICATION_JSON)
                .content("{\"kind\":\"hotels\",\"name\":\"Lake Stay\",\"location\":\"Srinagar\",\"price\":4500}"))
                .andExpect(status().isCreated());
        mvc.perform(get("/api/hotels")).andExpect(jsonPath("$[?(@.name=='Lake Stay')]").exists());
    }


    @Test
    void expenseCrudKeepsValuesAndRejectsAnotherUser() throws Exception {
        MockHttpSession owner=register("Expense Owner","expense-"+UUID.randomUUID()+"@example.test");
        MockHttpSession other=register("Other Expense User","expense-other-"+UUID.randomUUID()+"@example.test");
        MvcResult result=mvc.perform(post("/api/expenses").with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(owner).contentType(MediaType.APPLICATION_JSON).content("{\"category\":\"Food\",\"amount\":1800,\"currency\":\"INR\"}"))
                .andExpect(status().isCreated()).andReturn();
        String id=json.readTree(result.getResponse().getContentAsString()).path("id").asText();
        mvc.perform(put("/api/expenses/"+id).with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(owner).contentType(MediaType.APPLICATION_JSON).content("{\"category\":\"Food\",\"amount\":125,\"currency\":\"INR\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.amount").value(125));
        mvc.perform(delete("/api/expenses/"+id).with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(other)).andExpect(status().isNotFound());
        mvc.perform(delete("/api/expenses/"+id).with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()).session(owner)).andExpect(status().isNoContent());
    }

    @Test
    void stateChangingCookieRequestsRequireCsrf() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content("{\"fullName\":\"Attack\",\"email\":\"attack@example.test\",\"password\":\"safe-password-123\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void startupDoesNotCreateDemoContent() throws Exception {
        mvc.perform(get("/api/destinations")).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(0)));
        mvc.perform(get("/api/guides")).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(0)));
    }
}
