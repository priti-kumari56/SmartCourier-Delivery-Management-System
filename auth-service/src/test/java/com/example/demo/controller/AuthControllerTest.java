package com.example.demo.controller;

import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.SignupRequest;
import com.example.demo.service.AuthService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Arrays;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    private MockMvc mockMvc;

    @Mock
    private AuthService authService;

    @InjectMocks
    private AuthController authController;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private AuthResponse sampleAuthResponse;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(authController).build();
        sampleAuthResponse = new AuthResponse(1L, "mock-token", "user@example.com", "Test User", "CUSTOMER", null);
    }

    @Test
    void signup_Returns201() throws Exception {
        SignupRequest request = new SignupRequest();
        request.setEmail("user@example.com");
        request.setPassword("password123");
        request.setFullName("Test User");
        request.setPhone("9999999999");

        when(authService.signup(any(SignupRequest.class))).thenReturn(sampleAuthResponse);

        mockMvc.perform(post("/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());
    }

    @Test
    void signup_Returns201_WithBodyFields() throws Exception {
        SignupRequest request = new SignupRequest();
        request.setEmail("user@example.com");
        request.setPassword("password123");
        request.setFullName("Test User");
        request.setPhone("9999999999");

        when(authService.signup(any(SignupRequest.class))).thenReturn(sampleAuthResponse);

        mockMvc.perform(post("/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").value("mock-token"))
                .andExpect(jsonPath("$.email").value("user@example.com"))
                .andExpect(jsonPath("$.fullName").value("Test User"))
                .andExpect(jsonPath("$.role").value("CUSTOMER"));
    }

    @Test
    void signup_ServiceCalledOnce() throws Exception {
        SignupRequest request = new SignupRequest();
        request.setEmail("user@example.com");
        request.setPassword("password123");
        request.setFullName("Test User");

        when(authService.signup(any())).thenReturn(sampleAuthResponse);

        mockMvc.perform(post("/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());

        verify(authService, times(1)).signup(any(SignupRequest.class));
    }

    @Test
    void login_Returns200() throws Exception {
        LoginRequest request = new LoginRequest();
        request.setEmail("user@example.com");
        request.setPassword("password123");

        when(authService.login(any(LoginRequest.class))).thenReturn(sampleAuthResponse);

        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    @Test
    void login_Returns200_WithTokenInBody() throws Exception {
        LoginRequest request = new LoginRequest();
        request.setEmail("user@example.com");
        request.setPassword("password123");

        when(authService.login(any(LoginRequest.class))).thenReturn(sampleAuthResponse);

        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("mock-token"))
                .andExpect(jsonPath("$.email").value("user@example.com"));
    }

    @Test
    void getAllUsers_Returns200() throws Exception {
        when(authService.getAllUsers()).thenReturn(Arrays.asList(sampleAuthResponse));

        mockMvc.perform(get("/auth/users"))
                .andExpect(status().isOk());
    }

    @Test
    void getAllUsers_ReturnsListWithFields() throws Exception {
        when(authService.getAllUsers()).thenReturn(Arrays.asList(sampleAuthResponse));

        mockMvc.perform(get("/auth/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].email").value("user@example.com"))
                .andExpect(jsonPath("$[0].token").value("mock-token"))
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void getAllUsers_EmptyList_Returns200() throws Exception {
        when(authService.getAllUsers()).thenReturn(Arrays.asList());

        mockMvc.perform(get("/auth/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void getUserById_Returns200() throws Exception {
        when(authService.getUserById(1L)).thenReturn(sampleAuthResponse);

        mockMvc.perform(get("/auth/users/1"))
                .andExpect(status().isOk());
    }

    @Test
    void getUserById_Returns200_WithCorrectBody() throws Exception {
        when(authService.getUserById(1L)).thenReturn(sampleAuthResponse);

        mockMvc.perform(get("/auth/users/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("user@example.com"))
                .andExpect(jsonPath("$.fullName").value("Test User"))
                .andExpect(jsonPath("$.role").value("CUSTOMER"));
    }

    @Test
    void deleteUser_Returns200() throws Exception {
        doNothing().when(authService).deleteUser(1L);

        mockMvc.perform(delete("/auth/users/1"))
                .andExpect(status().isOk())
                .andExpect(content().string("User deleted successfully"));
    }

    @Test
    void deleteUser_Returns200_WithMessage() throws Exception {
        doNothing().when(authService).deleteUser(1L);

        mockMvc.perform(delete("/auth/users/1"))
                .andExpect(status().isOk())
                .andExpect(content().string("User deleted successfully"));

        verify(authService, times(1)).deleteUser(1L);
    }
}