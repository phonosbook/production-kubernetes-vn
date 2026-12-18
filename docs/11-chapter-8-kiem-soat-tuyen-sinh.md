---
title: "CHAPTER 8 — Kiểm soát tuyển sinh"
---

# CHAPTER 8 — Kiểm soát tuyển sinh

Chúng tôi đã viết nhiều lần trong cuốn sách này về thiết kế mô-đun linh hoạt của Kubernetes là một trong những điểm mạnh lớn của nó.  Các mặc định hợp lý có thể được thay thế, tăng cường hoặc xây dựng dựa trên để cung cấp trải nghiệm thay thế hoặc đầy đủ tính năng hơn cho người tiêu dùng nền tảng.  Kiểm soát nhập học là một lĩnh vực được hưởng lợi đặc biệt từ mục tiêu thiết kế linh hoạt này. Kiểm soát tiếp nhận liên quan đến việc xác thực và thay đổi các yêu cầu đến máy chủ API Kubernetes *trước khi* chúng được lưu giữ trong etcd. Khả năng chặn các đối tượng có độ chi tiết và khả năng kiểm soát tốt này sẽ mở ra một số trường hợp sử dụng thú vị. Ví dụ:

- Đảm bảo rằng các đối tượng mới không thể được tạo trong Không gian tên hiện đang bị xóa (ở trạng thái kết thúc)
- Buộc các Pod mới sẽ không chạy với tư cách là người dùng root
- Đảm bảo rằng tổng bộ nhớ được sử dụng bởi tất cả các Pod trong Không gian tên không vượt quá giới hạn do người dùng xác định
- Đảm bảo rằng các quy tắc Ingress không thể bị ghi đè một cách vô tình
- Thêm thùng chứa sidecar vào mỗi Pod (ví dụ: Istio)

Trước tiên, chúng ta sẽ xem xét ở cấp độ cao hơn về chuỗi tiếp nhận, đây là quá trình tất cả các yêu cầu đến máy chủ API đều phải trải qua. Sau đó chúng ta sẽ chuyển sang đề cập đến các bộ điều khiển trong cây. Đây là các bộ điều khiển tiếp nhận tích hợp sẵn có thể được bật và tắt thông qua cờ tới máy chủ API và kích hoạt một số trường hợp sử dụng trước đó. Các trường hợp sử dụng khác yêu cầu triển khai tùy chỉnh hơn và được tích hợp thông qua mô hình webhook linh hoạt. Chúng tôi sẽ dành nhiều thời gian để tìm hiểu mô hình webhook vì nó cung cấp các tùy chọn mạnh mẽ và linh hoạt nhất để tích hợp kiểm soát truy cập vào một cụm. Cuối cùng, chúng ta sẽ kết thúc bằng việc đề cập đến Gatekeeper, một nguồn mở được nhiều người tin tưởng dự án triển khai mô hình webhook và cung cấp thêm chức năng thân thiện với người dùng.

Trong chương này, chúng ta sẽ đi sâu vào một số mã được viết bằng ngôn ngữ lập trình Go.  Kubernetes và nhiều công cụ gốc trên nền tảng đám mây khác được triển khai trong Go do tốc độ phát triển nhanh chóng, tính nguyên thủy đồng thời mạnh mẽ và thiết kế gọn gàng.  Không cần thiết phải biết. Hãy hiểu hầu hết chương này (nhưng chúng tôi khuyên bạn nên xem xét nó nếu bạn quan tâm đến công cụ Kubernetes) và chúng ta sẽ thảo luận về sự đánh đổi giữa việc cần có các kỹ năng phát triển khi cân nhắc các lựa chọn công cụ tùy chỉnh và có sẵn. **Chuỗi tiếp nhận Kubernetes** Trước khi xem xét kỹ hơn về chức năng và cơ chế của từng bộ điều khiển riêng lẻ, trước tiên chúng ta hãy hiểu luồng yêu cầu đến và đi từ máy chủ API Kubernetes như trong Hình 8-1.

![Hình](/img/p242-69.jpg)

*Hình 8-1. Chuỗi tuyển sinh.*

Ban đầu, khi các yêu cầu đến máy chủ API, chúng sẽ được xác thực và ủy quyền để đảm bảo rằng máy khách hợp lệ và có thể thực hiện hành động được yêu cầu (ví dụ: tạo một Pod trong một Không gian tên cụ thể) theo bất kỳ quy tắc RBAC nào được định cấu hình. Trong giai đoạn tiếp theo, các yêu cầu sẽ chuyển qua các bộ điều khiển tiếp nhận thay đổi được biểu thị bằng hộp màu xanh ngoài cùng bên trái trong Hình 8-1.  Đây có thể là các bộ điều khiển tích hợp hoặc các lệnh gọi tới các webhook đột biến bên ngoài (ngoài cây) (chúng ta sẽ thảo luận về những điều này sau trong chương này). Những bộ điều khiển này có thể sửa đổi các thuộc tính tài nguyên trước khi chúng chuyển sang các giai đoạn trong tương lai.  Để làm ví dụ về lý do tại sao điều này có thể hữu ích, hãy xem xét bộ điều khiển Tài khoản dịch vụ (được tích hợp và bật theo mặc định). Khi một Pod được gửi, bộ điều khiển Tài khoản dịch vụ sẽ kiểm tra thông số kỹ thuật của Pod để đảm bảo rằng nó đã đặt trường `serviceAccount` (SA). Nếu không, nó sẽ thêm trường và đặt nó vào `default` SA cho Không gian tên. Nó cũng thêm `ImagePullSecrets` và Khối lượng để cho phép Pod truy cập vào mã thông báo Tài khoản dịch vụ của nó.

Các yêu cầu sau đó trải qua quá trình xác thực lược đồ để đảm bảo rằng đối tượng được gửi là hợp lệ theo lược đồ đã xác định. Ở đây nó đảm bảo những thứ như trường bắt buộc được đặt. Thứ tự này rất quan trọng vì nó có nghĩa là chúng ta có thể đặt các trường trong việc thay đổi bộ điều khiển nhập học trước khi đối tượng được xác thực.

Giai đoạn cuối cùng trước khi đối tượng được lưu vào etcd là để nó đi qua các bộ điều khiển tiếp nhận hợp lệ, được biểu thị bằng hộp màu xanh ngoài cùng bên phải trong Hình 8-1. Đây có thể là các bộ điều khiển tích hợp hoặc các lệnh gọi tới các webhooks xác thực bên ngoài (ngoài cây) (chúng tôi sẽ đề cập ngắn gọn về những điều này sau trong chương này).  Các bộ điều khiển xác thực này khác với các bộ điều khiển đột biến ở chỗ chúng chỉ có thể thừa nhận hoặc từ chối yêu cầu, *không* sửa đổi tải trọng. Chúng khác với bước *xác thực lược đồ* trước đó ở chỗ chúng liên quan đến việc xác thực theo logic vận hành chứ không phải một lược đồ được tiêu chuẩn hóa.

Một ví dụ về việc xác thực bộ điều khiển nhập học là bộ điều khiển `NamespaceLifecycle`. Nó có một số công việc liên quan đến Không gian tên, nhưng công việc chúng ta sẽ xem xét là trách nhiệm từ chối các yêu cầu tạo đối tượng mới trong Không gian tên hiện đang bị xóa. Chúng ta có thể thấy hành vi trong đoạn mã này:

```
// ensure that we're not trying to create objects in terminating Namespaces
if a.GetOperation() == admission.Create {
  if namespace.Status.Phase != v1.NamespaceTerminating {
    return nil
  }
```

```
  err := admission.NewForbidden(a, fmt.Errorf("unable to create new content in
  namespace %s because it is being terminated", a.GetNamespace()))
  if apierr, ok := err.(*errors.StatusError); ok {
    apierr.ErrStatus.Details.Causes = append(apierr.ErrStatus.Details.Causes,
    metav1.StatusCause{
      Type:    v1.NamespaceTerminatingCause,
      Message: fmt.Sprintf("namespace %s is being terminated", a.GetNamespace()),
      Field:   "metadata.namespace",
    })
  }
  return err
}
```

Nếu thao tác là Tạo nhưng Không gian tên hiện  *chưa* kết thúc, thì không trả về lỗi. Yêu cầu sẽ vượt qua bộ điều khiển này.

Ngược lại, hãy trả về lỗi API cho biết Không gian tên đang bị chấm dứt.  Nếu một lỗi được trả về, yêu cầu sẽ bị từ chối.

Để một yêu cầu được chuyển và đối tượng được lưu vào etcd, nó phải được chấp nhận bởi  *tất cả* bộ điều khiển tiếp nhận xác thực. Để từ chối nó, chỉ có *một* bộ điều khiển cần từ chối nó.

**The Kubernetes Admission Chain** **|** **221**

## Bộ điều khiển nhập học trên cây

Khi Kubernetes được phát hành lần đầu tiên, chỉ có một số lượng giao diện tối thiểu để người dùng *cắm vào* hoặc mở rộng chức năng bên ngoài, chẳng hạn như Giao diện mạng container (CNI). Tất cả các hoạt động tích hợp khác với nhà cung cấp đám mây, nhà cung cấp dịch vụ lưu trữ và triển khai bộ điều khiển tiếp nhận đều được đưa vào cơ sở mã Kubernetes cốt lõi và thường được mô tả là  *in-tree*.  Theo thời gian, dự án đã tìm cách tăng số lượng giao diện có thể cắm được và chúng tôi đã thấy việc tạo ra Giao diện lưu trữ vùng chứa (CSI) cũng như xu hướng chuyển sang các nhà cung cấp đám mây bên ngoài.

Bộ điều khiển tiếp nhận là một lĩnh vực có nhiều tính năng cốt lõi vẫn còn trong cây. Kubernetes cung cấp nhiều bộ điều khiển tiếp nhận khác nhau có thể được bật hoặc tắt bằng cách định cấu hình cờ máy chủ API. Mô hình này đã tỏ ra có vấn đề đối với những người dùng nền tảng Kubernetes được quản lý trên nền tảng đám mây, những người trước đây không có quyền truy cập để định cấu hình các cờ đó. PodSecurityPolicy (PSP) là một ví dụ về bộ điều khiển cho phép các khả năng bảo mật nâng cao và mạnh mẽ trên toàn cụm nhưng  *không* được bật theo mặc định, do đó loại trừ người dùng được hưởng lợi từ nó. Tuy nhiên, kiểm soát tiếp nhận đang dần đi theo xu hướng chuyển mã ra khỏi máy chủ API và hướng tới khả năng cắm tăng lên. Sự khởi đầu của quá trình này đi kèm với việc bổ sung các webhook thay đổi và xác thực. Đây là hai bộ điều khiển tiếp nhận linh hoạt cho phép chúng tôi chỉ định rằng máy chủ API sẽ chuyển tiếp các yêu cầu (phù hợp với tiêu chí cụ thể) và ủy quyền các quyết định tiếp nhận cho các webhook bên ngoài. Chúng ta sẽ thảo luận những điều này chi tiết hơn trong phần tiếp theo. Một bước khác trong quy trình này là việc ngừng sử dụng bộ điều khiển tích hợp PodSecurityPolicy hiện tại đã được thông báo. Mặc dù có nhiều cách tiếp cận để thay thế nó, chúng tôi cho rằng việc triển khai PSP sẽ được giao cho bộ điều khiển tiếp nhận bên ngoài khi cộng đồng tiếp tục chuyển mã ra khỏi cây.  Trên thực tế, chúng tôi tin rằng nhiều bộ điều khiển tiếp nhận tích hợp sẵn cuối cùng sẽ được chuyển ra khỏi cây. Những điều này sẽ được thay thế bằng các đề xuất sử dụng công cụ của bên thứ ba hoặc các thành phần được tiêu chuẩn hóa nằm trong tổ chức thượng nguồn Kubernetes chứ không phải cơ sở mã cốt lõi, từ đó cho phép người dùng lựa chọn mặc định hợp lý với khả năng thay thế nếu cần.

Một tập hợp con của bộ điều khiển tiếp nhận tích hợp được bật theo mặc định. Chúng được dự định là một tập hợp *giá trị mặc* *định hợp lý* sẽ hoạt động tốt cho hầu hết các cụm.  Chúng tôi sẽ không sao chép danh sách ở đây nhưng bạn nên cẩn thận để đảm bảo các bộ điều khiển bạn cần đã được bật. Cũng lưu ý rằng UX của tính năng này có thể hơi khó hiểu.  Để bật các bộ điều khiển bổ sung (không mặc định), bạn phải sử dụng cờ `--enable-` `admission-plugins` cho máy chủ API và để  *tắt* bộ điều khiển mặc định, bạn phải chỉ định tham số danh sách `--disable-admission-plugins`.

Có rất nhiều thông tin hữu ích về bộ điều khiển trong cây có sẵn trong tài liệu chính thức của Kubernetes, vì vậy chúng tôi sẽ không đề cập nhiều hơn về chúng ở đây. Sức mạnh thực sự của bộ điều khiển tiếp nhận được kích hoạt bởi hai webhook xác thực và biến đổi đặc biệt, đây là nơi chúng ta sẽ hướng tới tiếp theo!

## Webhook

Tất cả bộ điều khiển truy cập đều nằm trong *đường dẫn quan trọng* đối với các yêu cầu gửi đến máy chủ API Kubernetes. Chúng có phạm vi khác nhau nên không phải tất cả các yêu cầu đều có thể bị chặn, nhưng bạn chắc chắn nên lưu ý điều này khi bật và/hoặc đưa chúng vào.  Điều này đặc biệt có liên quan khi thảo luận về bộ điều khiển truy cập webhook vì hai lý do. Đầu tiên, chúng đã tăng thêm độ trễ khi chúng nằm ngoài cây và phải được gọi thông qua HTTPS.  Thứ hai, chúng có phạm vi chức năng tiềm năng rộng lớn, thậm chí có thể liên quan đến các hệ thống của bên thứ ba.  Cần phải hết sức cẩn thận để làm cho bộ điều khiển tiếp nhận hoạt động hiệu quả nhất có thể và quay trở lại khi có cơ hội sớm nhất.

Webhooks là một loại bộ điều khiển tiếp nhận đặc biệt.  Chúng ta có thể định cấu hình máy chủ API Kubernetes để gửi yêu cầu API đến các điểm cuối webhook bên ngoài và nhận được phản hồi quyết định (liệu yêu cầu ban đầu có nên được cho phép, bị từ chối hay bị thay đổi/thay đổi hay không). Điều này cực kỳ mạnh mẽ vì một số lý do:

- Máy chủ web nhận có thể được viết bằng bất kỳ ngôn ngữ nào có thể hiển thị trình nghe HTTPS. Chúng tôi có thể tận dụng các khung web, thư viện và kiến thức chuyên môn có sẵn để triển khai bất kỳ logic nào mà chúng tôi cần nhằm đưa ra quyết định tuyển sinh.
- Chúng có thể chạy trong hoặc ngoài cụm. Ví dụ: chúng ta có thể tận dụng các nguyên hàm khám phá và toán tử có sẵn nếu muốn chạy chúng trong cụm hoặc chúng ta có thể triển khai chức năng có thể sử dụng lại trong một hàm không có máy chủ.

**Webhooks** **|** **223**

- Chúng tôi có thể đưa ra chú thích tới các hệ thống và kho dữ liệu bên ngoài Kubernetes để đưa ra quyết định chính sách. Ví dụ: chúng ta có thể truy vấn hệ thống bảo mật tập trung để kiểm tra xem các hình ảnh cụ thể có được phê duyệt để sử dụng trong bảng kê khai Kubernetes hay không.

Máy chủ API sẽ gọi webhooks qua TLS, vì vậy webhooks phải xuất trình các chứng chỉ được API Kubernetes tin cậy.  Điều này thường đạt được bằng cách triển khai Trình quản lý chứng chỉ vào cụm và tự động tạo chứng chỉ. Nếu hết cụm, bạn sẽ cần cung cấp các chứng chỉ được máy chủ Kubernetes API tin cậy, từ CA gốc công khai hoặc một số CA nội bộ mà Kubernetes biết.

Để mô hình webhook hoạt động, phải có lược đồ xác định cho các thông báo yêu cầu và phản hồi được trao đổi giữa máy chủ API và máy chủ webhook.  Trong Kubernetes, điều này được định nghĩa là một đối tượng RecruitmentReview và là một tải trọng JSON chứa thông tin về yêu cầu, bao gồm:

- Phiên bản, nhóm và loại API
- Siêu dữ liệu như tên và Không gian tên cũng như ID duy nhất để tương quan với quyết định phản hồi
- Thao tác đã được thực hiện (ví dụ: TẠO)
- Thông tin về người dùng bắt đầu yêu cầu bao gồm cả tư cách thành viên nhóm của họ
- Đây có phải là yêu cầu *chạy thử* hay không (điều này rất quan trọng vì chúng ta sẽ thấy sau khi thảo luận về các cân nhắc trong thiết kế)
- Tài nguyên thực tế

Webhook nhận có thể sử dụng tất cả thông tin này để tính toán quyết định tiếp nhận. Sau khi quyết định, máy chủ cần phản hồi bằng thông báo RecruitmentReview của riêng nó (lần này có trường `response`). Nó sẽ chứa:

- ID duy nhất từ yêu cầu (để tương quan)
- Liệu yêu cầu có được phép tiếp tục hay không
- Trạng thái và thông báo lỗi tùy chỉnh tùy chọn

Việc xác thực webhook không thể sửa đổi các yêu cầu được gửi tới chúng và chỉ có thể chấp nhận hoặc từ chối đối tượng ban đầu. Hạn chế này khiến chúng khá hạn chế; tuy nhiên, chúng rất phù hợp khi đảm bảo rằng các đối tượng được áp dụng cho cụm tuân thủ các tiêu chuẩn bảo mật (ID người dùng cụ thể, không gắn kết máy chủ, v.v.) hoặc chứa tất cả siêu dữ liệu cần thiết (nhãn nhóm nội bộ, chú thích, v.v.).

Trong trường hợp webhook *thay đổi*, cấu trúc phản hồi cũng có thể bao gồm một bộ bản vá (nếu muốn). Đây là chuỗi được mã hóa base64 chứa cấu trúc JSONPatch hợp lệ chứa đựng những thay đổi cần được thực hiện đối với yêu cầu trước khi yêu cầu đó được chấp nhận vào máy chủ API. Nếu bạn muốn có giải thích chi tiết hơn về tất cả các trường và cấu trúc của đối tượng RecruitmentReview thì tài liệu chính thức ở đây sẽ làm rất tốt. Một ví dụ đơn giản về bộ điều khiển đột biến có thể là một ví dụ bổ sung một tập hợp nhãn chứa siêu dữ liệu dành riêng cho nhóm hoặc khối lượng công việc vào Nhóm hoặc Triển khai. Một cách sử dụng bộ điều khiển đột biến phức tạp hơn nhưng phổ biến hơn mà bạn có thể gặp là việc đưa proxy sidecar vào nhiều triển khai lưới dịch vụ. Cách thức hoạt động của nó là lưới dịch vụ (trong trường hợp này là Istio) chạy bộ điều khiển tiếp nhận làm thay đổi các thông số kỹ thuật của Pod để thêm một thùng chứa sidecar sẽ tham gia vào mặt phẳng dữ liệu của lưới.  Việc chèn này diễn ra theo mặc định nhưng có thể bị ghi đè bằng các chú thích ở cấp độ Không gian tên hoặc Nhóm để cung cấp khả năng kiểm soát bổ sung. Mô hình này là một cách hiệu quả để làm phong phú thêm các Triển khai với chức năng bổ sung nhưng che giấu sự phức tạp đó để cải thiện trải nghiệm của người dùng cuối. Tuy nhiên, cũng như nhiều quyết định khác, đây có thể là con dao hai lưỡi.  Một nhược điểm của bộ điều khiển đột biến là khả năng hiển thị bị loại bỏ khỏi người dùng cuối, với các đối tượng được áp dụng cho cụm không nhất quán với những đối tượng mà họ tạo ban đầu, có khả năng gây nhầm lẫn nếu người dùng không biết rằng bộ điều khiển đột biến đang hoạt động trên cụm.

### Định cấu hình bộ điều khiển truy cập Webhook

Quản trị viên cụm có thể sử dụng các loại MutatingWebhookConfiguration và Validating- WebhookConfiguration để chỉ định cấu hình của webhook động. Sau đây là một ví dụ có chú thích mô tả ngắn gọn các phần có liên quan. Chúng ta sẽ đi sâu vào một số vấn đề cần cân nhắc nâng cao hơn đối với một số lĩnh vực này trong phần sau:

```
apiVersion: admissionregistration.k8s.io/v1
kind: MutatingWebhookConfiguration
metadata:
  name: "test-mutating-hook"
webhooks:
- name: "test-mutating-hook"
  rules:
  - apiGroups:   [""]
    apiVersions: ["v1"]
    operations:  ["CREATE"]
    resources:   ["pods"]
    scope:       "Namespaced"
  clientConfig:
    service:
      namespace: test-ns
      name: test-service
```

**Webhooks** **|** **225**

```
      path: /test-path
      port: 8443
    caBundle: "Ci0tLS0tQk...tLS0K"
  admissionReviewVersions: ["v1", "v1beta1"]
  sideEffects: "None"
  timeoutSeconds: "5"
  reinvocationPolicy: "IfNeeded"
  failurePolicy: "Fail"
```

Quy tắc phù hợp. API/loại/phiên bản/hoạt động nào webhook này sẽ được gửi.

Các thao tác sẽ kích hoạt lệnh gọi đến webhook.

Loại nào để nhắm mục tiêu.

Nên nhắm mục tiêu tài nguyên ở phạm vi không gian tên hay ở phạm vi cụm. Mô tả cách máy chủ API kết nối với webhook. Trong trường hợp này, nó nằm trong cụm tại *test-service.test-ns.svc*.

Gói CA được mã hóa PEM sẽ được sử dụng để xác thực chứng chỉ máy chủ của webhook.

Khai báo `admissionReviewVersions` mà webhook hỗ trợ. Mô tả liệu webhook có

tác dụng phụ bên ngoài hay không (gọi/phụ thuộc vào hệ thống bên ngoài).

Phải đợi bao lâu cho đến khi kích hoạt `failurePolicy`.

Liệu webhook này có thể được gọi lại hay không (điều này có thể xảy ra sau khi các webhook khác được gọi).

Webhook sẽ không *mở* hay *đóng*. Điều này có ý nghĩa bảo mật.

Như bạn có thể thấy trong cấu hình trước, chúng tôi có thể rất chi tiết trong việc chọn những yêu cầu mà chúng tôi muốn chặn bằng webhook tuyển sinh của mình. Ví dụ: nếu chúng tôi chỉ muốn nhắm mục tiêu các yêu cầu đang tạo Bí mật, chúng tôi có thể sử dụng quy tắc sau:

```
# <...snip...>
rules:
- apiGroups:   [""]
  apiVersions: ["v1"]
  operations:  ["CREATE"]
  resources:   ["secrets"]
```

```
  scope:       "Namespaced"
# <...snip...>
```

Ngoài ra, chúng ta có thể kết hợp điều này với Không gian tên hoặc bộ chọn đối tượng để mang lại mức độ chi tiết cao hơn.  Những điều này cho phép chúng tôi chỉ định bất kỳ số lượng Không gian tên nào để nhắm mục tiêu và/hoặc các đối tượng có nhãn cụ thể;  ví dụ: trong đoạn mã sau, chúng tôi chỉ chọn Bí mật nằm trong Không gian tên có nhãn `webhook: enabled`:

```
# <...snip...>
namespaceSelector:
  matchExpressions:
  - key: webhook
    operator: In
    values: ["enabled"]
# <...snip...>
```

**Cân nhắc khi thiết kế Webhook** Có một số yếu tố cần lưu ý khi viết và triển khai webhook tuyển sinh. Chúng ta sẽ nói chi tiết hơn về cách những điều này tác động đến một số tình huống thực tế trong phần tiếp theo, nhưng ở mức độ cao hơn, bạn nên lưu ý những mối quan tâm sau:

*Chế độ lỗi* Nếu webhook không thể truy cập được hoặc gửi phản hồi không xác định trở lại máy chủ API thì nó được coi là không thành công. Quản trị viên phải chọn không *mở* hoặc *đóng* trong tình huống này bằng cách đặt trường `failurePolicy` thành `Ignore` (cho phép yêu cầu) hoặc `Fail` (từ chối yêu cầu).

Đối với các webhook liên quan đến bảo mật (hoặc chức năng quan trọng), `Fail` là lựa chọn an toàn nhất. Đối với các móc không quan trọng `Ignore` có thể an toàn (có thể kết hợp với bộ điều khiển đối chiếu làm bản sao lưu). Kết hợp những đề xuất này với những đề xuất được thảo luận trong mục hiệu suất trong danh sách này.

*Đặt hàng* Điều đầu tiên cần lưu ý liên quan đến luồng yêu cầu máy chủ API là các webhook đột biến sẽ được gọi (có thể nhiều hơn một lần)  *trước khi* các webhook xác thực được gọi.  Điều này quan trọng vì nó cho phép xác thực webhook (có thể từ chối yêu cầu dựa trên yêu cầu bảo mật) để luôn xem được phiên bản *cuối* *cùng* của tài nguyên trước khi áp dụng.

Các webhooks đột biến không được đảm bảo sẽ được gọi theo một thứ tự cụ thể và có thể được gọi nhiều lần nếu các hook tiếp theo sửa đổi một yêu cầu. Điều này có thể được sửa đổi bằng cách chỉ định `reinvocationPolicy`, nhưng lý tưởng nhất là các webhooks nên được thiết kế có tính bình thường để đảm bảo việc sắp xếp không ảnh hưởng đến chức năng của chúng.

**Webhooks** **|** **227**

*Hiệu suất* Webhooks được gọi là một phần trong đường dẫn quan trọng của các yêu cầu chuyển đến máy chủ API.  Nếu một webhook ở mức quan trọng (liên quan đến bảo mật) và không đóng được (nếu hết thời gian chờ, yêu cầu sẽ bị từ chối) thì webhook đó phải được thiết kế với tính sẵn sàng cao.  Như một trong những đồng nghiệp cũ đáng kính của chúng tôi thường nhận xét, việc kiểm soát truy cập có thể trở thành  *nút thắt cổ chai như một dịch vụ* nếu người dùng không cẩn thận khi áp dụng nó. Nếu webhook sử dụng nhiều tài nguyên và/hoặc có các phần phụ thuộc bên ngoài, thì cần cân nhắc tần suất gọi hook và tác động hiệu suất của việc thêm chức năng vào đường dẫn quan trọng. Trong những tình huống này, một bộ điều khiển có khả năng điều hòa các đối tượng trong cụm có thể thích hợp hơn.  Khi viết cấu hình webhook, bạn nên cố gắng thu hẹp phạm vi chúng càng chặt chẽ càng tốt để đảm bảo chúng không được gọi một cách không cần thiết hoặc trên các tài nguyên không liên quan. *Tác dụng phụ* Một số webhooks có thể chịu trách nhiệm sửa đổi các tài nguyên bên ngoài (ví dụ: một số tài nguyên trong nhà cung cấp đám mây) dựa trên yêu cầu gửi tới API Kubernetes.  Các webhooks này phải biết và tôn trọng tùy chọn `dryRun` cũng như bỏ qua việc sửa đổi trạng thái bên ngoài khi tùy chọn này được bật.  Webhooks có trách nhiệm tuyên bố rằng chúng không có tác dụng phụ hoặc tôn trọng tùy chọn này bằng cách đặt trường `sideEf` `fects`. Thông tin thêm về các tùy chọn hợp lệ cho trường này và hoạt động của từng tùy chọn được trình bày chi tiết trong tài liệu chính thức. **Viết Webhook đột biến** Trong phần này, chúng ta sẽ xem xét hai cách tiếp cận để viết một webhook tuyển sinh thay đổi. Trước tiên, chúng ta sẽ nói ngắn gọn về việc triển khai một trình xử lý HTTPS đơn giản, không phụ thuộc vào ngôn ngữ. Sau đó, chúng ta sẽ đi sâu hơn vào trường hợp sử dụng thực tế trong khi đề cập đến dự án ngược dòng thời gian chạy bộ điều khiển, được thiết kế để giúp các nhóm phát triển các thành phần bộ điều khiển Kubernetes. Cả hai giải pháp trong phần này đều yêu cầu kiến thức chuyên môn về Go (dành cho bộ điều khiển- thời gian chạy) hoặc ngôn ngữ lập trình khác. Có những trường hợp yêu cầu này là trở ngại cho việc tạo và triển khai bộ điều khiển nhập học. Nếu nhóm của bạn không có kinh nghiệm hoặc cần viết webhook riêng, phần cuối cùng trong chương này sẽ đưa ra giải pháp cho các chính sách tiếp nhận có thể định cấu hình mà không yêu cầu kiến thức lập trình.

**Trình xử lý HTTPS đơn giản** Một trong những lợi thế của mô hình webhook dành cho bộ điều khiển tiếp nhận là chúng tôi có thể triển khai chúng từ đầu bằng bất kỳ ngôn ngữ nào. Các ví dụ chúng tôi đang sử dụng ở đây được viết bằng Go, nhưng bất kỳ ngôn ngữ nào có khả năng xử lý HTTP và phân tích cú pháp JSON hỗ trợ TLS đều được chấp nhận.

Cách viết webhook này mang lại sự linh hoạt nhất để tích hợp với các ngăn xếp hiện tại đang được sử dụng nhưng lại phải trả giá bằng nhiều sự trừu tượng hóa cấp cao (mặc dù các ngôn ngữ có thư viện máy khách Kubernetes trưởng thành có thể giảm bớt điều này). Như được mô tả trong phần giới thiệu của phần này, webhook kiểm soát tiếp nhận nhận và trả lại các yêu cầu từ và đến máy chủ API. Lược đồ của những thông báo này đã được biết rõ nên có thể nhận yêu cầu và sửa đổi đối tượng (thông qua các bản vá) theo cách thủ công.

Để có ví dụ cụ thể về phương pháp này, chúng ta hãy xem xét kỹ hơn về Vai trò AWS IAM dành cho tài khoản dịch vụ đang biến đổi webhook. Webhook này được sử dụng để đưa Khối lượng dự kiến vào các nhóm bằng mã thông báo Tài khoản dịch vụ có thể được sử dụng để xác thực các dịch vụ AWS. (Xem Chương 10 để biết thêm chi tiết về khía cạnh bảo mật của trường hợp sử dụng này.)

```
// <...snip...>
type patchOperation struct {
  Op    string      `json:"op"`
  Path  string      `json:"path"`
  Value interface{} `json:"value,omitempty"`
}
```

```
volume := corev1.Volume{
  Name: m.volName,
  VolumeSource: corev1.VolumeSource{
    Projected: &corev1.ProjectedVolumeSource{
      Sources: []corev1.VolumeProjection{
        {
          ServiceAccountToken: &corev1.ServiceAccountTokenProjection{
            Audience:          audience,
            ExpirationSeconds: &m.Expiration,
            Path:              m.tokenName,
          },
        },
      },
    },
  },
}
```

```
patch := []patchOperation{
  {
    Op:    "add",
    Path:  "/spec/volumes/0",
```

**Writing a Mutating Webhook** **|** **229**

```
    Value: volume,
  },
}
```

```
if pod.Spec.Volumes == nil {
  patch = []patchOperation{
    {
      Op:   "add",
      Path: "/spec/volumes",
      Value: []corev1.Volume{
        volume,
      },
    },
  }
}
```

```
patchBytes, err := json.Marshal(patch)
// <...snip...>
```

Xác định cấu trúc `patchOperation` sẽ được sắp xếp thành JSON để phản hồi lại máy chủ API Kubernetes.

Xây dựng cấu trúc `Volume` với nội dung ServiceAccountToken có liên quan. Tạo

một phiên bản của `patchOperation` với nội dung Tập được tạo trước đó.

Nếu hiện tại không có Tập nào, hãy tạo khóa đó và thêm nội dung Tập được tạo trước đó.

Tạo đối tượng JSON chứa nội dung bản vá.

Lưu ý rằng việc triển khai thực tế cho webhook tuyển sinh này bao gồm một số chức năng bổ sung cũng được thêm vào bộ bản vá (ví dụ: thêm các biến môi trường), nhưng chúng tôi sẽ bỏ qua chức năng đó vì mục đích của ví dụ này. Sau khi bộ bản vá hoàn tất, chúng ta cần trả về một đối tượng RecruitmentResponse có chứa bộ bản vá của chúng ta (trường `Patch` trong đoạn mã sau):

```
return &v1beta1.AdmissionResponse{
  Allowed: true,
  Patch:   patchBytes,
  PatchType: func() *v1beta1.PatchType {
    pt := v1beta1.PatchTypeJSONPatch
    return &pt
  }(),
}
```

Trong ví dụ này, chúng ta có thể thấy có rất nhiều công việc thủ công phải thực hiện để tạo các bộ bản vá và xây dựng phản hồi thích hợp cho máy chủ API. Điều này thậm chí còn xuất hiện khi sử dụng một số thư viện Kubernetes có sẵn bằng ngôn ngữ Go. Tuy nhiên, chúng tôi đã bỏ qua một lượng lớn mã hỗ trợ cần thiết để xử lý lỗi, tắt máy nhẹ nhàng, xử lý tiêu đề HTTP, v.v.

Mặc dù cách tiếp cận này mang lại cho chúng tôi sự linh hoạt tối đa nhưng nó đòi hỏi nhiều kiến thức về lĩnh vực hơn và phức tạp hơn khi triển khai và duy trì. Sự đánh đổi này hẳn đã quá quen thuộc với hầu hết độc giả.  và cần phải cẩn thận khi đánh giá các trường hợp sử dụng cụ thể và chuyên môn nội bộ của bạn.

Trong phần tiếp theo, chúng ta sẽ thấy một cách tiếp cận loại bỏ nhiều công việc soạn sẵn và đặt riêng để triển khai khung trợ giúp ngược dòng, bộ điều khiển-thời gian chạy.

**Thời gian chạy bộ điều khiển**

Trong phần này, chúng ta sẽ đi sâu vào thời gian chạy của bộ điều khiển dự án ngược dòng và xem nó cung cấp những phần trừu tượng nào trên thư viện máy khách Kubernetes gốc để giúp việc viết bộ điều khiển tiếp nhận được sắp xếp hợp lý hơn.  Để cung cấp nhiều màu sắc hơn, chúng tôi sẽ sử dụng bộ điều khiển nguồn mở mà chúng tôi đã xây dựng để đáp ứng yêu cầu của cộng đồng như một cách minh họa một số ưu điểm của thời gian chạy bộ điều khiển và đề cập đến một số kỹ thuật cũng như cạm bẫy đã thảo luận trước đó.  Mặc dù chúng tôi đã đơn giản hóa phần nào chức năng và mã của bộ điều khiển để ngắn gọn nhưng các ý tưởng cốt lõi cơ bản vẫn được giữ nguyên.

### Kubebuilder

Kho lưu trữ ngược dòng chứa các ví dụ có thể giúp bạn bắt đầu triển khai webhook cho các loại tích hợp sẵn (ví dụ: Pod, Triển khai, v.v.).  Nếu bạn muốn triển khai webhook cho tài nguyên tùy chỉnh (CRD), thì dự án Kubebuilder có lẽ phù hợp hơn cho một giải pháp tổng thể.  Kubebuilder sử dụng `controller-runtime` và cung cấp các tiện ích và trợ giúp tạo bổ sung. Chúng ta sẽ tìm hiểu sâu hơn về CRD và Kubebuilder ở phần sau của cuốn sách này.

Nếu bạn  sử dụng Kubebuilder, dự án sẽ cung cấp một hệ thống đánh dấu thuận tiện cho phép bạn tạo các tệp kê khai có liên quan để triển khai webhook của mình tới cụm Kuber-netes. Ví dụ:

```
/* +kubebuilder:webhook:path=/infoblox-ipam,mutating=true,failurePolicy=fail,
groups="infrastructure.cluster.x-k8s.io",resources=vspheremachines,
verbs=create,versions=v1alpha3,
name=mutating.infoblox.ipam.vspheremachines.infrastructure.cluster.x-k8s.io */
```

Bộ điều khiển mà chúng ta sẽ giới thiệu là một webhook được thiết kế để thực hiện các hành động sau:

**Writing a Mutating Webhook** **|** **231**

1. Theo dõi các đối tượng Cluster API VSphereMachine.
2. Dựa trên trường có thể định cấu hình, phân bổ địa chỉ IP trong hệ thống IPAM bên ngoài (trong trường hợp này là Infoblox).
3. Chèn IP được phân bổ vào trường IP tĩnh trong VSphereMachine. 4. Cho phép thực hiện yêu cầu đột biến thông qua máy chủ API Kubernetes (bởi bộ điều khiển API cụm) và tiếp tục tồn tại trong etcd.

Trường hợp sử dụng này là một ứng cử viên sáng giá cho một webhook đột biến được xây dựng tùy chỉnh (sử dụng bộ điều khiển thời gian chạy) vì một số lý do:

- Chúng ta cần thay đổi yêu cầu thêm địa chỉ IP  *trước khi* yêu cầu truy cập máy chủ API (nếu không sẽ bị lỗi).
- Chúng tôi đang kêu gọi một hệ thống bên ngoài (Infoblox) và do đó có thể tận dụng thư viện Go của nó để tương tác.
- Một lượng nhỏ bản soạn sẵn cho phép các nhà phát triển cộng đồng và/hoặc khách hàng mới hơn hiểu và mở rộng chức năng.

Mặc dù nằm ngoài phạm vi của chương  *này* nhưng chúng tôi đã kèm theo webhook này một bộ điều khiển chạy trong cụm. Điều này rất quan trọng khi webhooks của bạn tương tác và sửa đổi hoặc phụ thuộc vào trạng thái *bên ngoài* (Infoblox trong trường hợp này) vì bạn phải liên tục điều chỉnh trạng thái đó, thay vì dựa vào trạng thái vừa thấy tại thời điểm tiếp nhận. Đây là điều cần cân nhắc khi xây dựng một webhook tuyển sinh đột biến và có thể làm tăng độ phức tạp của các giải pháp của bạn nếu cần có thành phần bổ sung.

Webhook trong thời gian chạy bộ điều khiển phải triển khai phương thức `Handle` có chữ ký là:

```
func (w *Webhook) Handle(
  ctx context.Context,
  req admission.Request) admission.Response
```

Đối tượng `admission.Request` là một sự trừu tượng hóa đối với JSON thô mà webhooks nhận được và cung cấp quyền truy cập dễ dàng vào đối tượng được áp dụng thô, thao tác đang được thực thi (ví dụ: `CREATE`) và nhiều phần siêu dữ liệu hữu ích khác:

```
vm := &v1alpha3.VSphereMachine{}
err := w.decoder.DecodeRaw(req.Object, vm)
if err != nil {
  return admission.Errored(http.StatusBadRequest, err)
}
```

Tạo một đối tượng VSphereMachine mới.

Sử dụng bộ giải mã tích hợp để giải mã đối tượng thô từ yêu cầu vào đối tượng Go VSphereMachine.

Sử dụng phương thức tiện lợi `Errored` để xây dựng và trả về phản hồi lỗi nếu bước giải mã trả về lỗi.

Đối tượng `vm` từ yêu cầu có thể được sửa đổi hoặc xác thực theo bất kỳ cách nào trước khi phản hồi được trả về. Trong ví dụ sau, chúng tôi đang kiểm tra xem liệu chú thích `infoblox` (biểu thị rằng webhook của chúng tôi sẽ thực hiện hành động) có xuất hiện trên đối tượng VSpher- eMachine hay không.  Đây là một bước quan trọng cần thực hiện sớm trong webhook vì chúng ta có thể rút ngắn bất kỳ logic nào khác nếu không thực hiện hành động nào. Nếu không có chú thích, chúng tôi sử dụng phương thức `Allowed` tiện lợi để trả đối tượng chưa sửa đổi về máy chủ API càng nhanh càng tốt.  Như chúng tôi đã thảo luận trước đó trong “Cân nhắc về thiết kế Webhook” trên trang 227, webhook nằm trên đường dẫn quan trọng đối với các yêu cầu API và mọi hành động chúng tôi thực hiện bên trong chúng phải nhanh nhất có thể:

```
if _, ok := vm.Annotations["infoblox"]; !ok {
  return admission.Allowed("Nothing to do")
}
```

Giả sử chúng tôi *nên* xử lý yêu cầu này và logic trước đó không kích hoạt, chúng tôi truy xuất địa chỉ IP từ Infoblox (không hiển thị) và ghi trực tiếp vào đối tượng `vm`:

```
vm.Spec.VirtualMachineCloneSpec.Network.Devices[0].IPAddrs[0] = ipFromInfoblox
marshaledVM, err := json.Marshal(vm)
if err != nil {
  return admission.Errored(http.StatusInternalServerError, err)
}
return admission.PatchResponseFromRaw(req.Object.Raw, marshaledVM)
```

Đặt trường IP trên đối tượng `vm`, từ đó *thay đổi* đối tượng đó.

Sắp xếp đối tượng `vm` thành JSON sẵn sàng gửi lại máy chủ API. Nếu việc sắp

xếp không thành công, chúng tôi sẽ sử dụng phương pháp xử lý lỗi tiện lợi mà

chúng tôi đã thấy trước đó. Một phương thức thuận tiện khác,

`PatchReponseFromRaw`, gửi phản hồi lại. Chúng ta sẽ thảo luận vấn đề này chi tiết

hơn sau.

**Writing a Mutating Webhook** **|** **233**

Có những trường hợp sử dụng mà bạn có thể muốn và/hoặc cần chặn `DELETE` yêu cầu tới máy chủ API. Một ví dụ về điều này có thể là dọn sạch một số trạng thái bên ngoài có thể bị ràng buộc với các tài nguyên trong cụm. Mặc dù điều này *có thể* được thực hiện trong webhook, nhưng bạn nên xem xét liệu bạn đang mở hay đóng không thành công và nguy cơ có trạng thái căn chỉnh sai trong trường hợp trước.  Lý tưởng nhất là nên triển khai logic xóa bằng bộ hoàn thiện và bộ điều khiển tùy chỉnh chạy trong cụm để đảm bảo việc dọn dẹp.

Trong đoạn mã trước, chúng ta thấy một phương thức tiện lợi khác của bộ điều khiển-thời gian chạy, `PatchResponseFromRaw`. Phương thức này sẽ tự động tính toán các khác biệt JSONPatch cần thiết giữa đối tượng thô ban đầu và đối tượng chúng ta đã sửa đổi trước khi gửi phản hồi được tuần tự hóa chính xác.  So với cách tiếp cận thủ công hơn được đề cập trong phần trước, đây là một cách tuyệt vời để loại bỏ một số phần soạn sẵn và làm cho mã bộ điều khiển của chúng ta gọn gàng hơn.

Trong trường hợp móc xác thực đơn giản, chúng ta cũng có thể tận dụng các hàm tiện lợi như `admission.Allowed()` và `admission.Denied()` có thể được sử dụng sau khi xử lý logic cần thiết.

Nếu chúng ta đang thao tác trạng thái bên ngoài như một phần của bộ điều khiển tiếp nhận, chúng ta cần lưu ý và kiểm tra điều kiện `req.DryRun`. Nếu điều này được đặt, người dùng chỉ thực hiện yêu cầu chạy thử, không hoạt động và chúng tôi phải đảm bảo rằng bộ điều khiển của chúng tôi *không* thay đổi trạng thái bên ngoài trong trường hợp này.

Thời gian chạy bộ điều khiển cung cấp nền tảng rất vững chắc để xây dựng bộ điều khiển tiếp nhận, cho phép chúng tôi tập trung vào logic mà chúng tôi muốn triển khai với bản soạn sẵn tối thiểu. Tuy nhiên, nó đòi hỏi kiến thức chuyên môn về lập trình và logic tiếp nhận bị xáo trộn bên trong mã bộ điều khiển, có khả năng dẫn đến nhiều kết quả khó hiểu hoặc không mong muốn hơn cho người dùng cuối.

Trong phần tiếp theo của chương này, chúng ta sẽ xem xét một mô hình mới nổi tập trung hóa logic chính sách và giới thiệu một ngôn ngữ tiêu chuẩn cho các quy tắc ra quyết định của tác giả. Các công cụ xuất hiện trong lĩnh vực này cố gắng kết hợp tính linh hoạt của bộ điều khiển tùy chỉnh với các tính năng hữu dụng hơn cho những người vận hành và/hoặc người dùng cuối ít kỹ thuật hơn.

### Hệ thống chính sách tập trung

Cho đến nay chúng ta đã xem xét một số phương pháp khác nhau để triển khai và cấu hình bộ điều khiển tiếp nhận. Mỗi phương pháp đều có những đánh đổi cụ thể riêng cần phải được cân nhắc khi lựa chọn áp dụng chúng.  Trong phần cuối cùng này, chúng ta sẽ đề cập đến một mô hình mới nổi về tập trung logic chính sách vào một nơi và sử dụng các ngôn ngữ được tiêu chuẩn hóa để thể hiện các quy tắc cho phép/từ chối. Mô hình này có hai ưu điểm chính:

- Kiến thức lập trình không bắt buộc phải có để tạo bộ điều khiển tiếp nhận vì chúng ta có thể thể hiện các quy tắc bằng ngôn ngữ chính sách cụ thể (ngược lại với ngôn ngữ lập trình có mục đích chung).  Điều này cũng có nghĩa là những thay đổi về logic không yêu cầu phải xây dựng lại và triển khai lại bộ điều khiển mỗi lần.
- Các chính sách và quy tắc được lưu trữ ở một vị trí duy nhất (trong hầu hết các trường hợp là chính cụm đó) để xem, chỉnh sửa và kiểm tra.

Mô hình này đang được xây dựng và triển khai bởi một số công cụ nguồn mở và thường bao gồm hai thành phần:

- Ngôn ngữ chính sách/truy vấn có thể thể hiện các điều kiện về việc một đối tượng nên được chấp nhận hay từ chối.
- Bộ điều khiển nằm trong cụm đóng vai trò là bộ điều khiển tiếp nhận. Công việc của người kiểm soát là đánh giá các chính sách/quy tắc đối với các đối tượng truy cập vào máy chủ API và đưa ra quyết định thừa nhận hoặc từ chối.

Trong phần còn lại của chương này, chúng ta sẽ tập trung vào cách triển khai phổ biến nhất của mô hình chính sách tập trung có tên là Gatekeeper, mặc dù các công cụ khác như Kyverno cũng đang thu hút được sự chú ý.  Gatekeeper được xây dựng trên một công cụ cấp thấp hơn có tên là Tác nhân chính sách mở (OPA). OPA là một công cụ chính sách nguồn mở áp dụng các chính sách được viết bằng ngôn ngữ Rego cho các tài liệu JSON được nhập và trả về kết quả.

### Ngôn ngữ Rego

Rego là ngôn ngữ truy vấn khai báo được sử dụng bởi Tác nhân chính sách mở. Nó được tạo bởi những người tạo ra OPA và được sử dụng làm ngôn ngữ chính sách trong công cụ OPA.  Nó không được thiết kế để trở thành ngôn ngữ lập trình có mục đích chung và chuyên dùng để truy vấn và thực hiện các phép toán logic trên cấu trúc dữ liệu. Cách tiếp cận này mang lại một cú pháp khá gọn gàng nhưng ban đầu có thể khó đọc và viết.  Chúng tôi sẽ không trình bày chi tiết về cú pháp Rego trong cuốn sách này nhưng có một cổng đào tạo trực tuyến nơi người dùng có thể tìm hiểu Rego và kiểm tra kiến thức của họ miễn phí.

Ứng dụng gọi điện có thể sử dụng OPA bằng cách nhận kết quả và quyết định cách tiếp tục (đưa ra quyết định chính sách).  Chúng ta biết từ chương này rằng Kubernetes có một lược đồ tiêu chuẩn để gửi yêu cầu và nhận phản hồi quyết định tiếp nhận, vì vậy có vẻ như đây là một sự phù hợp đầy hứa hẹn.  Tuy nhiên, bản thân OPA là nền tảng/ngữ cảnh bất khả tri và chỉ đơn giản là một công cụ chính sách hoạt động trên JSON. Chúng ta cần một bộ điều khiển sẽ hoạt động như một giao diện giữa công cụ OPA và Kubernetes.  Gatekeeper là công cụ hoàn thành vai trò giao diện đó và cung cấp một số chức năng gốc Kubernetes bổ sung xung quanh các mẫu và khả năng mở rộng để giúp người vận hành nền tảng tạo và áp dụng chính sách dễ dàng hơn.  Gatekeeper được triển khai tới

**Centralized Policy Systems** **|** **235** cluster làm bộ điều khiển tiếp nhận cho phép người dùng viết quy tắc trong Rego để đưa ra quyết định về chính sách tiếp nhận về các tài nguyên Kubernetes đang được áp dụng cho cụm. Gatekeeper kích hoạt một mô hình trong đó người vận hành cụm có thể tạo và hiển thị các mẫu chính sách đặt trước dưới dạng `ConstraintTemplate` CRD.  Các mẫu này tạo CRD mới cho các ràng buộc cụ thể có thể chấp nhận các tham số đầu vào tùy chỉnh (giống như một hàm). Cách tiếp cận này rất mạnh vì sau đó người dùng cuối có thể tạo một thể hiện của ràng buộc với các giá trị của riêng họ, giá trị này sẽ được Gatekeeper sử dụng như một phần của kiểm soát tiếp nhận vào cụm.

Vì một số lý do được trình bày chi tiết ở phần sau của phần này, bạn nên lưu ý rằng Gatekeeper hiện không *mở* theo mặc định. Điều này có thể có những tác động nghiêm trọng đến vấn đề bảo mật và bạn nên hiểu kỹ sự cân bằng (chi tiết trong chương này và trong phần lớn tài liệu chính thức) liên quan đến từng phương pháp trước khi triển khai các giải pháp này trong sản xuất.

Một quy tắc chung mà chúng tôi đã triển khai tại hiện trường là đảm bảo rằng các nhóm không thể ghi đè tài nguyên Ingress hiện có.  Đây là yêu cầu trong hầu hết các cụm Kubernetes và một số bộ điều khiển Ingress (ví dụ: Contour) cung cấp các cơ chế để bảo vệ khỏi điều này ngay lập tức.  Tuy nhiên, nếu công cụ của bạn không như vậy, bạn có thể sử dụng Gatekeeper để thực thi quy tắc này. Kịch bản này là một trong nhiều kịch bản được duy trì như một thư viện các chính sách chung trong tài liệu chính thức của Gatekeeper. Trong tình huống này, cần phải đưa ra quyết định chính sách dựa trên dữ liệu  *tồn tại* *bên ngoài đối tượng* đang được áp dụng cho cụm.  Chúng ta cần truy vấn trực tiếp Kubernetes để biết tài nguyên Ingress nào đã tồn tại và có thể kiểm tra siêu dữ liệu xung quanh chúng để so sánh với tài nguyên đang được áp dụng.

Hãy lấy một ví dụ thậm chí còn phức tạp hơn được xây dựng dựa trên những ý tưởng này và chúng ta sẽ hướng dẫn cách triển khai từng tài nguyên. Trong trường hợp này, chúng tôi sẽ chú thích một Không gian tên bằng mẫu biểu thức chính quy và đảm bảo mọi Ingress được áp dụng trong Không gian tên đó đều tuân theo biểu thức chính quy.  Chúng tôi đã đề cập trước đó rằng chúng tôi cần có thông tin về cụm để Gatekeeper đưa ra quyết định chính sách.  Điều này đạt được bằng cách xác định cấu hình đồng bộ hóa để chỉ định tài nguyên nào trong Kubernetes sẽ được đồng bộ hóa với bộ đệm của Gatekeeper (để cung cấp nguồn dữ liệu có thể truy vấn đó):

```
apiVersion: config.gatekeeper.sh/v1alpha1
kind: Config
metadata:
  name: config
  namespace: "gatekeeper-system"
spec:
  sync:
    syncOnly:
      - group: "extensions"
```

```
        version: "v1beta1"
        kind: "Ingress"
      - group: "networking.k8s.io"
        version: "v1beta1"
        kind: "Ingress"
      - group: ""
        version: "v1"
        kind: "Namespace"
```

Phần `sync` chỉ định tất cả tài nguyên Kubernetes mà Gatekeeper nên lưu vào bộ đệm để hỗ trợ đưa ra các quyết định chính sách.

Bộ đệm tồn tại để loại bỏ nhu cầu Gatekeeper tiếp tục truy vấn máy chủ API Kubernetes để tìm các tài nguyên cần thiết. Tuy nhiên, Gatekeeper có khả năng đưa ra quyết định dựa trên dữ liệu *cũ*. Để giảm thiểu điều này, có khả năng kiểm tra thực hiện các chính sách không liên tục đối với các tài nguyên hiện có và ghi lại các vi phạm trong trường `status` của mỗi ràng buộc. Những điều này cần được theo dõi để đảm bảo rằng các vi phạm xảy ra (có thể do đọc bộ đệm cũ) không bị bỏ chọn.

Sau khi áp dụng cấu hình, quản trị viên có thể tạo `ConstraintTem` `plate`. Tài nguyên này xác định nội dung chính của chính sách và mọi tham số đầu vào có sẵn để quản trị viên hoặc người vận hành khác cung cấp/ghi đè:

```
apiVersion: templates.gatekeeper.sh/v1beta1
kind: ConstraintTemplate
metadata:
  name: limitnamespaceingress
spec:
  crd:
    spec:
      names:
        kind: LimitNamespaceIngress
        listKind: LimitNamespaceIngressList
        plural: limitnamespaceingresss
        singular: limitnamespaceingress
      validation:
        # Schema for the `parameters` field in the constraint
        openAPIV3Schema:
          properties:
            annotation:
              type: string
  targets:
    - target: admission.k8s.gatekeeper.sh
      rego: |
        package limitnamespaceingress
```

```
        violation[{"msg": msg}] {
```

**Centralized Policy Systems** **|** **237**

```
          cluster := data.inventory.cluster.v1
          namespace := cluster.Namespace[input.review.object.metadata.namespace]
          regex := namespace.metadata.annotations[input.parameters.annotation]
          hosts := input.review.object.spec.rules[_].host
          not re_match(regex, hosts)
          msg := sprintf("Only ingresses matching %v in namespace %v allowed",
             [regex ,input.review.object.metadata.namespace])
        }
```

Phần `properties` xác định các tham số đầu vào sẽ có sẵn để đưa vào chính sách Rego cho mỗi lần khởi tạo quy tắc.

Phần `targets` chứa mã Rego cho các quy tắc chính sách của chúng tôi.  Chúng ta sẽ không đi sâu vào cú pháp Rego ở đây nhưng lưu ý rằng tham số đầu vào đang được tham chiếu qua `input.parameters.<parameter_name>` (trong trường hợp này là `annotation`). `annotation` trong tham số đầu vào tùy chỉnh cho phép người dùng chỉ định tên chú thích cụ thể mà Gatekeeper sẽ lấy mẫu biểu thức chính quy từ đó. Rego sẽ không gây ra vi phạm nếu có bất kỳ tuyên bố nào trả về `False`.  Trong trường hợp này, chúng tôi đang kiểm tra xem máy chủ  *có* khớp với biểu thức chính quy hay không, vì vậy, để đảm bảo điều đó không gây ra vi phạm, chúng tôi cần đảo ngược `re_match()` bằng `not` để đảm bảo rằng kết quả trùng khớp tích cực không gây ra vi phạm và thay vào đó *cho phép* yêu cầu thông qua kiểm soát tiếp nhận. Cuối cùng, chúng tôi tạo một phiên bản của chính sách trước đó để định cấu hình Gatekeeper nhằm áp dụng nó cho các tài nguyên cụ thể như một phần của kiểm soát tiếp nhận.  Đối tượng `LimitNamespaceIn` `gress` chỉ định rằng quy tắc sẽ áp dụng cho các đối tượng Ingress cho cả `apiGroups` và chỉ định `allowed-ingress-pattern` làm chú thích cần được kiểm tra cho mẫu biểu thức chính quy (đây là tham số đầu vào có thể tùy chỉnh):

```
apiVersion: constraints.gatekeeper.sh/v1beta1
kind: LimitNamespaceIngress
metadata:
  name: limit-namespace-ingress
spec:
  match:
    kinds:
      - apiGroups: ["extensions", "networking.k8s.io"]
        kinds: ["Ingress"]
  parameters:
    annotation: allowed-ingress-pattern
```

Cuối cùng, đối tượng Namespace được áp dụng với chú thích và mẫu tùy chỉnh.  Ở đây chúng tôi đang chỉ định biểu thức chính quy `\w\.my-namespace\.com` trong trường `allowed-` `ingress-pattern`:

```
apiVersion: v1
kind: Namespace
metadata:
  annotations:
    # Note regex special character escaping
    allowed-ingress-pattern: \w\.my-namespace\.com
  name: ingress-test
```

Các bước thiết lập hiện đã hoàn tất. Chúng ta có thể bắt đầu thêm các đối tượng Ingress và các quy tắc mà chúng ta đã định cấu hình sẽ đánh giá dựa trên chúng và cho phép hoặc từ chối sự tồn tại/tạo của Ingress:

```
# FAILS because the host doesn't match the pattern above
apiVersion: networking.k8s.io/v1beta1
kind: Ingress
metadata:
  name: test-1
  namespace: ingress-test
spec:
  rules:
  - host: foo.other-namespace.com
    http:
      paths:
      - backend:
          serviceName: service1
          servicePort: 80
---
# SUCCEEDS as the pattern matches
apiVersion: networking.k8s.io/v1beta1
kind: Ingress
metadata:
  name: test-2
  namespace: ingress-test
spec:
  rules:
  - host: foo.my-namespace.com
    http:
      paths:
      - backend:
          serviceName: service2
          servicePort: 80
```

Lần xâm nhập thứ hai sẽ thành công khi `spec.rules.host` khớp với mẫu biểu thức chính quy được chỉ định trong chú thích `allowed-ingress-pattern` trên không gian Tên `ingress-test`. Tuy nhiên, Ingress đầu tiên không khớp và dẫn đến lỗi:

```
Error from server ([denied by limit-namespace-ingress] Only ingresses with
host matching \w\.my-namespace\.com are allowed in namespace ingress-test):
error when creating "ingress.yaml": admission webhook "validation.gatekeeper.sh"
denied the request: [denied by limit-namespace-ingress] Only ingresses with host
matching \w\.my-namespace\.com are allowed in namespace ingress-test
```

**Centralized Policy Systems** **|** **239**

Gatekeeper có một số điểm mạnh:

- Mô hình `ConstraintTemplate` có thể mở rộng cho phép quản trị viên xác định các chính sách chung và chia sẻ/tái sử dụng chúng dưới dạng thư viện trong toàn tổ chức.
- Mặc dù nó đòi hỏi kiến thức về Rego nhưng không cần có thêm kinh nghiệm về ngôn ngữ lập trình, giúp giảm bớt rào cản gia nhập đối với việc thiết kế và tạo chính sách.
- Công nghệ cơ bản (OPA) khá hoàn thiện và được hỗ trợ tốt trong cộng đồng. Gatekeeper là một lớp mới hơn nhưng đã được hỗ trợ sớm mạnh mẽ.
- Việc hợp nhất tất cả việc thực thi chính sách vào một bộ điều khiển tiếp nhận cho phép chúng tôi truy cập vào nhật ký kiểm tra tập trung, điều này thường rất quan trọng trong các môi trường được quản lý.

Điểm yếu chính của Gatekeeper là hiện tại nó không thể  *thay đổi* yêu cầu. Và mặc dù nó hỗ trợ các nguồn dữ liệu ngoài (thông qua nhiều phương pháp khác nhau), nhưng chúng có thể phức tạp khi triển khai.  Những vấn đề này chắc chắn sẽ được giải quyết trong tương lai, nhưng nếu bạn có yêu cầu cao trong những lĩnh vực đó, có thể bạn sẽ cần phải triển khai một trong những giải pháp kiểm soát tiếp nhận tùy chỉnh được mô tả trong các phần trước.

Một điều cần cân nhắc cuối cùng khi sử dụng Gatekeeper (và bất kỳ bộ điều khiển truy cập có mục đích chung nào) là phạm vi yêu cầu được các công cụ này nắm bắt có thể sẽ rất rộng.  Điều này là cần thiết để chúng trở nên hữu ích vì các quy tắc bao trùm nhiều đối tượng khác nhau có thể được viết và bản thân bộ điều khiển cần chứa một tập hợp các quyền để có thể nắm bắt chúng. Tuy nhiên, điều này có một số hậu quả:

- Như đã đề cập trước đây, những công cụ này nằm trong lộ trình quan trọng. Nếu có lỗi hoặc sự cố khác xảy ra với bộ điều khiển và/hoặc cấu hình của bạn thì có khả năng xảy ra tình trạng ngừng hoạt động trên diện rộng.
- Tiếp nối điểm trước, do bộ điều khiển chặn các yêu cầu *đến mặt phẳng điều* *khiển* nên có thể bạn, với tư cách là quản trị viên, cũng có thể tạm thời  *bị khóa* thực hiện các bước khắc phục.  Điều này đặc biệt phù hợp trong trường hợp các tài nguyên quan trọng và/hoặc không thể thiếu đối với *hoạt động* của cụm (ví dụ: tài nguyên mạng, v.v.).
- Phạm vi rộng nhất thiết phải yêu cầu chính sách RBAC rộng được đính kèm với bộ điều khiển/máy chủ chính sách tiếp nhận. Nếu có một lỗ hổng trong phần mềm này thì khả năng xảy ra các hành động phá hoại là rất đáng kể.

Bạn nên tránh định cấu hình webhook tuyển sinh để chặn các tài nguyên nhắm mục tiêu vào Vùng tên `kube-system`.  Các đối tượng trong Không gian tên này thường không thể thiếu đối với hoạt động của cụm và việc vô tình thay đổi hoặc từ chối các đối tượng này có thể gây ra các vấn đề nghiêm trọng trong cụm.

## Tóm tắt

Trong chương này, chúng ta đã đề cập đến nhiều cách để có thể kiểm soát những đối tượng nào được nhận vào cụm Kubernetes.  Giống như nhiều mối quan tâm mà chúng tôi đề cập trong cuốn sách này, mỗi cách đều có những đánh đổi và quyết định cụ thể riêng liên quan đến yêu cầu cá nhân của bạn. Kiểm soát truy cập là một lĩnh vực mà việc kiểm tra cẩn thận hơn và kiến thức sâu hơn là điều cần thiết, do ứng dụng nặng nề của nó trong lĩnh vực bảo mật cụm và khối lượng công việc.

Bộ điều khiển tích hợp cung cấp một bộ chức năng vững chắc nhưng không chắc là tất cả những gì bạn cần.  Chúng tôi kỳ vọng ngày càng nhiều hành động này sẽ chuyển sang các bộ điều khiển bên ngoài (ngoài luồng) nhằm tận dụng khả năng thay đổi và xác thực của webhook.  Trong thời gian tới, bạn có thể thấy rằng việc xây dựng webhook của riêng mình là cần thiết (từ đầu hoặc sử dụng một khung) để có được chức năng phức tạp hơn. Tuy nhiên, khi chúng tôi thấy các công cụ chính sách tiếp nhận rộng rãi như Gatekeeper trở nên hoàn thiện hơn, chúng tôi nghĩ rằng đây là nơi có thể bổ sung nhiều giá trị.

